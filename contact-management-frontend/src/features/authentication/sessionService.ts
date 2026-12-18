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
async function runRefresh(): Promise<AuthResponse> {
  const usedToken = tokenStorage.getRefreshToken(); // read AFTER acquiring the lock
  if (!usedToken) {
    throw new Error('No refresh token available');
  }
  try {
    const session = await authApi.refresh(usedToken);
    tokenStorage.setAccessToken(session.accessToken);
    tokenStorage.rotateRefreshToken(session.refreshToken);
    return session;
  } catch (error: unknown) {
    // An older failure must not wipe a newer token saved by another tab.
    if (tokenStorage.getRefreshToken() === usedToken) {
      tokenStorage.clear();
    }
    throw error;
  }
}

function refreshAcrossTabs(): Promise<AuthResponse> {
  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    return navigator.locks.request('cms-refresh-session', runRefresh);
  }
  return runRefresh(); // fallback for browsers without Web Locks
}

export function refreshSession(): Promise<AuthResponse> {
  inflightRefresh ??= refreshAcrossTabs().finally(() => {
    inflightRefresh = null;
  });
  return inflightRefresh;
}

/** Revokes the refresh token on the server (best effort) and wipes local credentials. */
export async function endSession(): Promise<void> {
  const refreshToken = tokenStorage.getRefreshToken();
  try {
    await authApi.logout(refreshToken);
  } catch {
    // The server being unreachable must never trap the user in a signed-in state.
  } finally {
    tokenStorage.clear();
  }
}
