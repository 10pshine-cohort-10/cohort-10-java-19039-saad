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
 * Refresh tokens are single use, so concurrent callers (React StrictMode, parallel 401s) must share one request.
 */
export function refreshSession(): Promise<AuthResponse> {
  if (inflightRefresh) {
    return inflightRefresh;
  }
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    return Promise.reject(new Error('No refresh token available'));
  }
  inflightRefresh = authApi
    .refresh(refreshToken)
    .then((session) => {
      tokenStorage.setAccessToken(session.accessToken);
      tokenStorage.rotateRefreshToken(session.refreshToken);
      return session;
    })
    .catch((error: unknown) => {
      tokenStorage.clear();
      throw error;
    })
    .finally(() => {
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
