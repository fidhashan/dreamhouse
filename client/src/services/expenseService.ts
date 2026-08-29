import { api } from './api';
import type { ApiResponse, Expense } from '../types';

export type ExpenseInput = Partial<
  Pick<
    Expense,
    'title' | 'description' | 'amount' | 'date' | 'category' | 'paymentMethod' | 'paymentStatus' | 'vendor' | 'notes' | 'stage'
  >
>;

export const expenseService = {
  listByProject: (projectId: string) =>
    api.get<ApiResponse<Expense[]>>(`/expenses/project/${projectId}`).then((res) => res.data.data),
  get: (id: string) => api.get<ApiResponse<Expense>>(`/expenses/${id}`).then((res) => res.data.data),
  create: (projectId: string, payload: ExpenseInput) =>
    api.post<ApiResponse<Expense>>(`/expenses/project/${projectId}`, payload).then((res) => res.data.data),
  update: (id: string, payload: ExpenseInput) =>
    api.put<ApiResponse<Expense>>(`/expenses/${id}`, payload).then((res) => res.data.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/expenses/${id}`).then((res) => res.data),
};
