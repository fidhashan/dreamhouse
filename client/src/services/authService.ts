import { api } from './api';
import type { ApiResponse, User } from '../types';

export interface AuthPayload {
  user: User;
  token: string;
}

export const authService = {
  register: (payload: { name: string; email: string; phone?: string; password: string; confirmPassword: string }) =>
    api.post<ApiResponse<AuthPayload>>('/auth/register', payload).then((res) => res.data.data),

  login: (payload: { email: string; password: string }) =>
    api.post<ApiResponse<AuthPayload>>('/auth/login', payload).then((res) => res.data.data),

  me: () => api.get<ApiResponse<{ user: User }>>('/auth/me').then((res) => res.data.data.user),

  forgotPassword: (email: string) => api.post<ApiResponse<null>>('/auth/forgot-password', { email }).then((res) => res.data.message),
};
