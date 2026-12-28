import { apiClient } from '../../services/apiClient';
import type { DashboardSummary } from '../../types/api';

export const dashboardApi = {
  getSummary: async (): Promise<DashboardSummary> => {
    const { data } = await apiClient.get<DashboardSummary>('/dashboard/summary');
    return data;
  },
};
