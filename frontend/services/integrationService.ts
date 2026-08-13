import api from '@/lib/api';
import type { ApiResponse, Product } from '@/types';

export interface ExternalProductItem {
  external_id: number;
  title: string;
  description: string;
  price_usd: number;
  price_idr: number;
  category: string;
  suggested_sku: string;
  thumbnail: string | null;
}

export const integrationService = {
  getExternalCatalog: () =>
    api.get<ApiResponse<ExternalProductItem[]>>('/integrations/products/external').then((r) => r.data),

  importProduct: (data: {
    external_id: number;
    title: string;
    description?: string;
    price_idr: number;
    category_name: string;
    initial_stock?: number;
    minimum_stock?: number;
  }) =>
    api.post<ApiResponse<Product>>('/integrations/products/import', data).then((r) => r.data),
};
