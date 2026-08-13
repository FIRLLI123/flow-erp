import api from '@/lib/api';
import type { ApiResponse, PurchaseRequest } from '@/types';

export const purchaseService = {
  getAll: () =>
    api.get<ApiResponse<PurchaseRequest[]>>('/purchase-requests').then((r) => r.data),

  getById: (id: number) =>
    api.get<ApiResponse<PurchaseRequest>>(`/purchase-requests/${id}`).then((r) => r.data),

  create: (data: { reason?: string; items: { product_id: number; quantity: number }[] }) =>
    api.post<ApiResponse<PurchaseRequest>>('/purchase-requests', data).then((r) => r.data),

  complete: (id: number) =>
    api.post<ApiResponse<PurchaseRequest>>(`/purchase-requests/${id}/complete`).then((r) => r.data),
};
