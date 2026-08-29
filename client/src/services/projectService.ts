import { api } from './api';
import type { ApiResponse, Project } from '../types';

export type ProjectInput = Partial<
  Pick<Project, 'name' | 'description' | 'location' | 'estimatedBudget' | 'startDate' | 'expectedCompletionDate' | 'status'>
>;

export const projectService = {
  list: () => api.get<ApiResponse<Project[]>>('/projects').then((res) => res.data.data),
  get: (id: string) => api.get<ApiResponse<Project>>(`/projects/${id}`).then((res) => res.data.data),
  create: (payload: ProjectInput) => api.post<ApiResponse<Project>>('/projects', payload).then((res) => res.data.data),
  update: (id: string, payload: ProjectInput) => api.put<ApiResponse<Project>>(`/projects/${id}`, payload).then((res) => res.data.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/projects/${id}`).then((res) => res.data),
};
