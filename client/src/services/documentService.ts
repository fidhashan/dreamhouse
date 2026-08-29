import { api } from './api';
import type { ApiResponse, ProjectDocument } from '../types';

export const documentService = {
  listByProject: (projectId: string) =>
    api.get<ApiResponse<ProjectDocument[]>>(`/documents/project/${projectId}`).then((res) => res.data.data),
  upload: (projectId: string, file: File, name?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (name) formData.append('name', name);
    return api
      .post<ApiResponse<ProjectDocument>>(`/documents/project/${projectId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data.data);
  },
  remove: (id: string) => api.delete<ApiResponse<null>>(`/documents/${id}`).then((res) => res.data),
};

export const fileUrl = (path: string) => {
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${base}${path}`;
};
