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

/** Reads the current refresh token together with the tier it was actually read from. */
function readSelected(): { token: string; tier: Tier } | null {
  const local = safeGet('local', REFRESH_KEY);
  if (local !== null) {
    return { token: local, tier: 'local' };
  }
  const session = safeGet('session', REFRESH_KEY);
  if (session !== null) {
    return { token: session, tier: 'session' };
  }
  if (memoryRefreshToken !== null) {
    return { token: memoryRefreshToken, tier: 'memory' };
  }
  return null;
}

export const tokenStorage = {
  getAccessToken(): string | null {
    return accessToken;
  },

  setAccessToken(token: string | null): void {
    accessToken = token;
  },

  getRefreshToken(): string | null {
    return readSelected()?.token ?? null;
  },

  /** Stores a refresh token from a fresh sign-in, honouring the "Remember me" choice. */
  setRefreshToken(token: string, remember: boolean): void {
    const target: StoreName = remember ? 'local' : 'session';
    const other: StoreName = remember ? 'session' : 'local';

    if (safeSet(target, REFRESH_KEY, token)) {
      // Persisted: drop the copy from the other store and from memory.
      safeRemove(other, REFRESH_KEY);
      memoryRefreshToken = null;
    } else {
      // Persistence failed: remove possibly stale stored copies and hold the new token in memory.
      safeRemove('local', REFRESH_KEY);
      safeRemove('session', REFRESH_KEY);
      memoryRefreshToken = token;
    }
  },

    /**
   * Replaces the refresh token in the tier it is currently read from (token rotation).
   * Returns false, writing nothing, if the stored token is no longer `usedToken`
   * (another tab stored a newer one).
   */
  rotateRefreshToken(token: string, usedToken: string): boolean {
    const selected = readSelected();
    if (selected?.token !== usedToken) {
      return false;
    }
    if (selected.tier === 'memory') {
      // Memory-only session: keep it memory-only, never promote it to persistent storage.
      memoryRefreshToken = token;
      return true;
    }
    this.setRefreshToken(token, selected.tier === 'local');
    return true;
  },

  clear(): void {
    accessToken = null;
    memoryRefreshToken = null;
    safeRemove('local', REFRESH_KEY);
    safeRemove('session', REFRESH_KEY);
  },
};