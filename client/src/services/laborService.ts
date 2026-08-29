import { api } from './api';
import type { ApiResponse, Labor } from '../types';

export type LaborInput = Partial<
  Pick<Labor, 'workerName' | 'role' | 'phone' | 'stage' | 'dailyRate' | 'daysWorked' | 'paidAmount' | 'startDate' | 'endDate' | 'notes'>
>;

export const laborService = {
  listByProject: (projectId: string) =>
    api.get<ApiResponse<Labor[]>>(`/labor/project/${projectId}`).then((res) => res.data.data),
  create: (projectId: string, payload: LaborInput) =>
    api.post<ApiResponse<Labor>>(`/labor/project/${projectId}`, payload).then((res) => res.data.data),
  update: (id: string, payload: LaborInput) =>
    api.put<ApiResponse<Labor>>(`/labor/${id}`, payload).then((res) => res.data.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/labor/${id}`).then((res) => res.data),
};
