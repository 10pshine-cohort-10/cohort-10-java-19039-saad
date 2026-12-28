import { apiClient } from '../../services/apiClient';
import type { User } from '../../types/api';

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  phone: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export const profileApi = {
  getProfile: async (): Promise<User> => {
    const { data } = await apiClient.get<User>('/users/profile');
    return data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<User> => {
    const { data } = await apiClient.put<User>('/users/profile', payload);
    return data;
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await apiClient.post('/users/change-password', payload);
  },
};
