/**
 * Token handling.
 *  - The short-lived access token lives only in memory (never written to disk).
 *  - The refresh token is persisted: localStorage when "Remember me" is ticked, sessionStorage otherwise.
 */
const REFRESH_KEY = 'cms.refreshToken';

let accessToken: string | null = null;

function safeGet(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value);
  } catch {
    // Storage may be unavailable (private mode / quota); the session then lasts until the tab reloads.
  }
}

function safeRemove(storage: Storage, key: string): void {
  try {
    storage.removeItem(key);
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
    return safeGet(window.localStorage, REFRESH_KEY) ?? safeGet(window.sessionStorage, REFRESH_KEY);
  },

  /** Stores a refresh token from a fresh sign-in, honouring the "Remember me" choice. */
  setRefreshToken(token: string, remember: boolean): void {
    safeRemove(window.localStorage, REFRESH_KEY);
    safeRemove(window.sessionStorage, REFRESH_KEY);
    safeSet(remember ? window.localStorage : window.sessionStorage, REFRESH_KEY, token);
  },

  /** Replaces the refresh token in whichever storage currently holds it (token rotation). */
  rotateRefreshToken(token: string): void {
    const remembered = safeGet(window.localStorage, REFRESH_KEY) !== null;
    this.setRefreshToken(token, remembered);
  },

  clear(): void {
    accessToken = null;
    safeRemove(window.localStorage, REFRESH_KEY);
    safeRemove(window.sessionStorage, REFRESH_KEY);
  },
};
