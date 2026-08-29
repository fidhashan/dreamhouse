import { api } from './api';
import type { ApiResponse, ConstructionStage } from '../types';

export type StageInput = Partial<
  Pick<ConstructionStage, 'name' | 'description' | 'estimatedBudget' | 'progress' | 'status' | 'startDate' | 'expectedEndDate' | 'order'>
>;

export const stageService = {
  listByProject: (projectId: string) =>
    api.get<ApiResponse<ConstructionStage[]>>(`/stages/project/${projectId}`).then((res) => res.data.data),
  create: (projectId: string, payload: StageInput) =>
    api.post<ApiResponse<ConstructionStage>>(`/stages/project/${projectId}`, payload).then((res) => res.data.data),
  update: (id: string, payload: StageInput) =>
    api.put<ApiResponse<ConstructionStage>>(`/stages/${id}`, payload).then((res) => res.data.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/stages/${id}`).then((res) => res.data),
};
