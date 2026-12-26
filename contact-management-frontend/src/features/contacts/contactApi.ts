import { apiClient } from '../../services/apiClient';
import type { ContactDetail, ContactSummary, CreateContactPayload, PageResponse } from '../../types/api';

export interface GetContactsParams {
  page?: number;
  size?: number;
  query?: string;
  company?: string;
  city?: string;
  sort?: string;
}

export const contactApi = {
  getContacts: async (params: GetContactsParams = {}): Promise<PageResponse<ContactSummary>> => {
    const { data } = await apiClient.get<PageResponse<ContactSummary>>('/contacts', { params });
    return data;
  },

  getContactById: async (id: number): Promise<ContactDetail> => {
    const { data } = await apiClient.get<ContactDetail>(`/contacts/${id}`);
    return data;
  },

  createContact: async (payload: CreateContactPayload): Promise<ContactDetail> => {
    const { data } = await apiClient.post<ContactDetail>('/contacts', payload);
    return data;
  },

  updateContact: async (id: number, payload: CreateContactPayload): Promise<ContactDetail> => {
    const { data } = await apiClient.put<ContactDetail>(`/contacts/${id}`, payload);
    return data;
  },

  deleteContact: async (id: number): Promise<void> => {
    await apiClient.delete(`/contacts/${id}`);
  },
};
