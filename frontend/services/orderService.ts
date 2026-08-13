import api from '@/lib/api';
import type { ApiResponse, SalesOrder, OrderForm } from '@/types';

export const orderService = {
  getAll: (params?: { status?: string; search?: string }) =>
    api.get<ApiResponse<SalesOrder[]>>('/orders', { params }).then((r) => r.data),

  getById: (id: number) =>
    api.get<ApiResponse<SalesOrder>>(`/orders/${id}`).then((r) => r.data),

  create: (data: OrderForm) =>
    api.post<ApiResponse<SalesOrder>>('/orders', data).then((r) => r.data),
};
