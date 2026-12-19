/**
 * Token handling.
 *  - The short-lived access token lives only in memory (never written to disk).
 *  - The refresh token is persisted: localStorage when "Remember me" is ticked, sessionStorage otherwise.
 */
const REFRESH_KEY = 'cms.refreshToken';

type StoreName = 'local' | 'session';

let accessToken: string | null = null;

/** Acquires a storage object inside a try, because merely reading window.localStorage can throw. */
function getStore(name: StoreName): Storage | null {
  try {
    return name === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function safeGet(name: StoreName, key: string): string | null {
  try {
    return getStore(name)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeSet(name: StoreName, key: string, value: string): void {
  try {
    getStore(name)?.setItem(key, value);
  } catch {
    // Storage may be unavailable (private mode / quota); the session then lasts until the tab reloads.
  }
}

function safeRemove(name: StoreName, key: string): void {
  try {
    getStore(name)?.removeItem(key);
  } catch {
    // ignore
  }
}

export const tokenStorage = {
  getAccessToken(): string | null {
    return accessToken;
  },

  setAccessToken(token: string | null): void {
    accessToken = token;
  },

  getRefreshToken(): string | null {
    return safeGet('local', REFRESH_KEY) ?? safeGet('session', REFRESH_KEY);
  },

  /** Stores a refresh token from a fresh sign-in, honouring the "Remember me" choice. */
  setRefreshToken(token: string, remember: boolean): void {
    safeRemove('local', REFRESH_KEY);
    safeRemove('session', REFRESH_KEY);
    safeSet(remember ? 'local' : 'session', REFRESH_KEY, token);
  },

  /** Replaces the refresh token in whichever storage currently holds it (token rotation). */
  rotateRefreshToken(token: string): void {
    const remembered = safeGet('local', REFRESH_KEY) !== null;
    this.setRefreshToken(token, remembered);
  },

  clear(): void {
    accessToken = null;
    safeRemove('local', REFRESH_KEY);
    safeRemove('session', REFRESH_KEY);
  },
};