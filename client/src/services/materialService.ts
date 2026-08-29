import { api } from './api';
import type { ApiResponse, Material } from '../types';

export type MaterialInput = Partial<
  Pick<
    Material,
    'materialName' | 'category' | 'quantity' | 'unit' | 'pricePerUnit' | 'purchaseDate' | 'stage' | 'vendor' | 'paymentStatus' | 'notes'
  >
>;

export const materialService = {
  listByProject: (projectId: string) =>
    api.get<ApiResponse<Material[]>>(`/materials/project/${projectId}`).then((res) => res.data.data),
  create: (projectId: string, payload: MaterialInput) =>
    api.post<ApiResponse<Material>>(`/materials/project/${projectId}`, payload).then((res) => res.data.data),
  update: (id: string, payload: MaterialInput) =>
    api.put<ApiResponse<Material>>(`/materials/${id}`, payload).then((res) => res.data.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/materials/${id}`).then((res) => res.data),
};
