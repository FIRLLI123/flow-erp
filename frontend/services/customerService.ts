import api from '@/lib/api';
import type { ApiResponse, Customer, CustomerForm } from '@/types';

export const customerService = {
  getAll: (params?: { search?: string }) =>
    api.get<ApiResponse<Customer[]>>('/customers', { params }).then((r) => r.data),

  getById: (id: number) =>
    api.get<ApiResponse<Customer>>(`/customers/${id}`).then((r) => r.data),

  create: (data: CustomerForm) =>
    api.post<ApiResponse<Customer>>('/customers', data).then((r) => r.data),

  update: (id: number, data: CustomerForm) =>
    api.put<ApiResponse<Customer>>(`/customers/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete<ApiResponse<null>>(`/customers/${id}`).then((r) => r.data),
};
