import axios, { type InternalAxiosRequestConfig } from 'axios';
import { RefreshSupersededError , refreshSession } from '../features/authentication/sessionService';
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
      try {
        const session = await refreshSession();
        config.headers.Authorization = `Bearer ${session.accessToken}`;
        return await apiClient(config);
            } catch (refreshError) {
        if (!(refreshError instanceof RefreshSupersededError)) {
          sessionEvents.emitExpired();
        }
        throw error;
      }
    },
  );
}
