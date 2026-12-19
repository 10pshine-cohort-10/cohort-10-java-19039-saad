import axios, { type InternalAxiosRequestConfig } from 'axios';
import { isAuthFailure, RefreshSupersededError , refreshSession } from '../features/authentication/sessionService';
import { sessionEvents } from '../utils/sessionEvents';
import { tokenStorage } from '../utils/tokenStorage';
import { apiClient } from './apiClient';


const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let installed = false;

/** Adds the Bearer header and transparently refreshes the session once when a request returns 401. */
export function installAuthInterceptors(): void {
  if (installed) {
    return;
  }
  installed = true;

  apiClient.interceptors.request.use((config) => {
    const token = tokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  apiClient.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error) || !error.response || !error.config) {
        throw error;
      }
      const config = error.config as RetriableConfig;
      const isAuthCall = AUTH_PATHS.some((path) => config.url?.includes(path));
      if (error.response.status !== 401 || config._retry || isAuthCall || !tokenStorage.getRefreshToken()) {
        throw error;
      }

      config._retry = true;
let session;
try {
  session = await refreshSession();
} catch (refreshError) {
  if (!(refreshError instanceof RefreshSupersededError) && isAuthFailure(refreshError)) {
    sessionEvents.emitExpired();
  }
  throw error; // reject the original 401, as before
}

// Refresh succeeded: replay the request. If it fails, its own error reaches the caller
// unchanged and no session-expired event is emitted.
config.headers.Authorization = `Bearer ${session.accessToken}`;
return apiClient(config);
    },
  );
}
