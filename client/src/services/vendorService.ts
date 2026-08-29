import { api } from './api';
import type { ApiResponse, Vendor } from '../types';

export type VendorInput = Partial<Pick<Vendor, 'name' | 'company' | 'phone' | 'email' | 'address' | 'category' | 'notes'>>;

export const vendorService = {
  listByProject: (projectId: string) =>
    api.get<ApiResponse<Vendor[]>>(`/vendors/project/${projectId}`).then((res) => res.data.data),
  create: (projectId: string, payload: VendorInput) =>
    api.post<ApiResponse<Vendor>>(`/vendors/project/${projectId}`, payload).then((res) => res.data.data),
  update: (id: string, payload: VendorInput) =>
    api.put<ApiResponse<Vendor>>(`/vendors/${id}`, payload).then((res) => res.data.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/vendors/${id}`).then((res) => res.data),
};
