import { api } from './api';
import type { ApiResponse, Payment } from '../types';

export type PaymentInput = Partial<
  Pick<Payment, 'amount' | 'paymentDate' | 'paymentMethod' | 'referenceNumber' | 'notes' | 'expense'>
>;

export const paymentService = {
  listByProject: (projectId: string) =>
    api.get<ApiResponse<Payment[]>>(`/payments/project/${projectId}`).then((res) => res.data.data),
  create: (projectId: string, payload: PaymentInput) =>
    api.post<ApiResponse<Payment>>(`/payments/project/${projectId}`, payload).then((res) => res.data.data),
  update: (id: string, payload: PaymentInput) =>
    api.put<ApiResponse<Payment>>(`/payments/${id}`, payload).then((res) => res.data.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/payments/${id}`).then((res) => res.data),
};
