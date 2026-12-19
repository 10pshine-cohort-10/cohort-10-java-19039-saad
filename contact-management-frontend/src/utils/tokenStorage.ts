/**
 * Token handling.
 *  - The short-lived access token lives only in memory (never written to disk).
 *  - The refresh token is persisted: localStorage when "Remember me" is ticked, sessionStorage otherwise.
 *  - If persisting fails (blocked or full storage), the refresh token is kept in memory so the
 *    session lasts until the tab reloads.
 */
const REFRESH_KEY = 'cms.refreshToken';

type StoreName = 'local' | 'session';
type Tier = StoreName | 'memory';

let accessToken: string | null = null;
let memoryRefreshToken: string | null = null;
// Where the refresh token was last stored by this tab. null = unknown (e.g. after a page reload).
let tier: Tier | null = null;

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

/** Returns true only if the value was really written. */
function safeSet(name: StoreName, key: string, value: string): boolean {
  try {
    const store = getStore(name);
    if (!store) {
      return false;
    }
    store.setItem(key, value);
    return true;
  } catch {
    return false;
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
    return safeGet('local', REFRESH_KEY) ?? safeGet('session', REFRESH_KEY) ?? memoryRefreshToken;
  },

  /** Stores a refresh token from a fresh sign-in, honouring the "Remember me" choice. */
  setRefreshToken(token: string, remember: boolean): void {
    const target: StoreName = remember ? 'local' : 'session';
    const other: StoreName = remember ? 'session' : 'local';

    if (safeSet(target, REFRESH_KEY, token)) {
      // Persisted: drop the copy from the other store and from memory.
      safeRemove(other, REFRESH_KEY);
      memoryRefreshToken = null;
      tier = target;
    } else {
      // Persistence failed: remove possibly stale stored copies and hold the new token in memory.
      safeRemove('local', REFRESH_KEY);
      safeRemove('session', REFRESH_KEY);
      memoryRefreshToken = token;
      tier = 'memory';
    }
  },

  /** Replaces the refresh token in the tier that currently holds it (token rotation). */
  rotateRefreshToken(token: string): void {
    if (tier === 'memory') {
      // Memory-only session: keep it memory-only, never promote it to persistent storage.
      memoryRefreshToken = token;
      return;
    }
    // Known tier first; otherwise (e.g. after reload) detect from what is stored.
    const remembered = tier ? tier === 'local' : safeGet('local', REFRESH_KEY) !== null;
    this.setRefreshToken(token, remembered);
  },

  clear(): void {
    accessToken = null;
    memoryRefreshToken = null;
    tier = null;
    safeRemove('local', REFRESH_KEY);
    safeRemove('session', REFRESH_KEY);
  },
};