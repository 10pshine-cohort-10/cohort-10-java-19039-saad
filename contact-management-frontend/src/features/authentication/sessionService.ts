import type { AuthResponse } from '../../types/api';
import { tokenStorage } from '../../utils/tokenStorage';
import { authApi } from './authApi';

let inflightRefresh: Promise<AuthResponse> | null = null;

/** Saves the tokens of a fresh sign-in / registration. */
export function persistNewSession(session: AuthResponse, remember: boolean): void {
  tokenStorage.setAccessToken(session.accessToken);
  tokenStorage.setRefreshToken(session.refreshToken, remember);
}

/**
 * Exchanges the stored refresh token for a new token pair.
 * Refresh tokens are single use, so callers must share one request: in the same tab through
 * `inflightRefresh`, and across tabs through a Web Lock. The token is read only after the lock is held,
 * so a tab never submits a token that another tab has already consumed.
 */
export function isAuthFailure(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const status = (error as { response?: { status?: number } }).response?.status;
  return status === 401 || status === 403;
}
/** Thrown when the stored refresh token changed while a refresh was in flight (logout or a newer sign-in). */
export class RefreshSupersededError extends Error {
  constructor() {
    super('Session changed during refresh');
    this.name = 'RefreshSupersededError';
  }
}
async function runRefresh(): Promise<AuthResponse> {
  const usedToken = tokenStorage.getRefreshToken(); // read AFTER acquiring the lock
  if (!usedToken) {
    throw new Error('No refresh token available');
  }
  try {
            const session = await authApi.refresh(usedToken);
    // Rotate first: returns false if logout or another tab changed the stored token.
    if (!tokenStorage.rotateRefreshToken(session.refreshToken, usedToken)) {
      // Superseded: revoke the rotated token best-effort so it cannot restore a session.
      try {
        await authApi.logout(session.refreshToken);
      } catch {
        // ignore, the server may be unreachable
      }
      throw new RefreshSupersededError();
    }
    tokenStorage.setAccessToken(session.accessToken);
    return session;
  
      } catch (error: unknown) {
    // Another tab or a newer sign-in replaced the stored token while this request was in flight.
    // Do not treat the server's rejection of the old token as a session expiry.
    if (error instanceof RefreshSupersededError) {
      throw error;
    }
    if (tokenStorage.getRefreshToken() !== usedToken) {
      throw new RefreshSupersededError();
    }
    // Clear only for real authentication failures (401/403); network errors keep the session.
    if (isAuthFailure(error)) {
      tokenStorage.clear();
    }
    throw error;
  }
}
const LOCK_KEY = 'cms.refreshLock';
const LOCK_TTL_MS = 20_000; // must exceed the apiClient timeout (15 s), or a live refresh loses its lease
const LOCK_WAIT_MS = 30_000; // must exceed LOCK_TTL_MS, or a waiter proceeds while the lease is held
const LOCK_POLL_MS = 100;

function readLease(): { owner: string; expires: number } | null {
  try {
    const raw = window.localStorage.getItem(LOCK_KEY);
    return raw ? (JSON.parse(raw) as { owner: string; expires: number }) : null;
  } catch {
    return null;
  }
}

/** Best-effort lease: write our id, then read it back to confirm we won. */
function tryAcquireLease(owner: string): boolean {
  try {
    const current = readLease();
    if (current && current.expires > Date.now()) {
      return false;
    }
    window.localStorage.setItem(LOCK_KEY, JSON.stringify({ owner, expires: Date.now() + LOCK_TTL_MS }));
    return readLease()?.owner === owner;
  } catch {
    return true; // storage blocked: coordination is impossible, so proceed
  }
}

function releaseLease(owner: string): void {
  try {
    if (readLease()?.owner === owner) {
      window.localStorage.removeItem(LOCK_KEY);
    }
  } catch {
    // ignore
  }
}
/** Unique id for the lease owner; works even where crypto.randomUUID is unavailable. */
function createOwnerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function refreshWithLeaseLock(): Promise<AuthResponse> {
  const owner = `${Date.now()}-${createOwnerId()}`;
  const deadline = Date.now() + LOCK_WAIT_MS;
  while (!tryAcquireLease(owner)) {
     if (Date.now() > deadline) {
      throw new Error('Timed out waiting for the refresh lease'); // never refresh without the lease
    }
    await new Promise((resolve) => setTimeout(resolve, LOCK_POLL_MS));
  }
  try {
    // runRefresh re-reads the stored token, so it uses the newest one
    // if another tab refreshed while we were waiting.
    return await runRefresh();
  } finally {
    releaseLease(owner);
  }
}

function refreshAcrossTabs(): Promise<AuthResponse> {
  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    return navigator.locks.request('cms-refresh-session', runRefresh);
  }
    return refreshWithLeaseLock(); // fallback for browsers without Web Locks
}

export function refreshSession(): Promise<AuthResponse> {
  inflightRefresh ??= refreshAcrossTabs().finally(() => {
    inflightRefresh = null;
  });
  return inflightRefresh;
}

/** Clears local credentials immediately and returns the token that must still be revoked on the server. */
export function clearLocalSession(): string | null {
  const refreshToken = tokenStorage.getRefreshToken();
  tokenStorage.clear();
  return refreshToken;
}

/** Best-effort server-side revocation. Never throws. */
export async function revokeOnServer(refreshToken: string | null): Promise<void> {
  try {
    await authApi.logout(refreshToken);
  } catch {
    // The server being unreachable must never trap the user in a signed-in state.
  }
}

/** Kept for existing callers: clear first, then revoke. */
export async function endSession(): Promise<void> {
  await revokeOnServer(clearLocalSession());
}