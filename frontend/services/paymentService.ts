import api from '@/lib/api';
import type { ApiResponse, Payment, PaymentMethod } from '@/types';

export const paymentService = {
  getAll: () =>
    api.get<ApiResponse<Payment[]>>('/payments').then((r) => r.data),

  getById: (id: number) =>
    api.get<ApiResponse<Payment>>(`/payments/${id}`).then((r) => r.data),

  process: (data: { sales_order_id: number; payment_method: PaymentMethod }) =>
    api.post<ApiResponse<{ payment: Payment; low_stock_triggers: number }>>('/payments', data).then((r) => r.data),
};
