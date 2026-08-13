import api from '@/lib/api';
import type { ApiResponse, Product, ProductForm, StockMovement } from '@/types';

export const productService = {
  getAll: (params?: { low_stock?: boolean; category_id?: number; search?: string }) =>
    api.get<ApiResponse<Product[]>>('/products', { params }).then((r) => r.data),

  getById: (id: number) =>
    api.get<ApiResponse<Product>>(`/products/${id}`).then((r) => r.data),

  create: (data: ProductForm) =>
    api.post<ApiResponse<Product>>('/products', data).then((r) => r.data),

  update: (id: number, data: Partial<ProductForm>) =>
    api.put<ApiResponse<Product>>(`/products/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete<ApiResponse<null>>(`/products/${id}`).then((r) => r.data),

  adjustStock: (id: number, data: { type: 'IN' | 'OUT' | 'ADJUSTMENT'; quantity: number; notes?: string }) =>
    api.post<ApiResponse<Product>>(`/products/${id}/adjust-stock`, data).then((r) => r.data),

  getMovements: (id: number) =>
    api.get<ApiResponse<StockMovement[]>>(`/products/${id}/movements`).then((r) => r.data),
};
