import api from '@/lib/api';
import type { ApiResponse, Category, CategoryForm } from '@/types';

export const categoryService = {
  getAll: () =>
    api.get<ApiResponse<Category[]>>('/categories').then((r) => r.data),

  getById: (id: number) =>
    api.get<ApiResponse<Category>>(`/categories/${id}`).then((r) => r.data),

  create: (data: CategoryForm) =>
    api.post<ApiResponse<Category>>('/categories', data).then((r) => r.data),

  update: (id: number, data: CategoryForm) =>
    api.put<ApiResponse<Category>>(`/categories/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete<ApiResponse<null>>(`/categories/${id}`).then((r) => r.data),
};
