import { apiClient } from '../../services/apiClient';
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../../types/api';

export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient.post<AuthResponse>('/auth/register', payload).then((response) => response.data),

  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse>('/auth/login', payload).then((response) => response.data),

  refresh: (refreshToken: string) =>
    apiClient.post<AuthResponse>('/auth/refresh', { refreshToken }).then((response) => response.data),

  logout: (refreshToken: string | null) =>
    apiClient.post<void>('/auth/logout', { refreshToken }).then(() => undefined),

  me: () => apiClient.get<User>('/auth/me').then((response) => response.data),
};
