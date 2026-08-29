import { api } from './api';
import type { ApiResponse, DashboardData } from '../types';

export const dashboardService = {
  get: (projectId: string) =>
    api.get<ApiResponse<DashboardData>>(`/dashboard/${projectId}`).then((res) => res.data.data),
};
