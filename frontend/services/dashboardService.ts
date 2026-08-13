import api from '@/lib/api';
import type { ApiResponse, SalesOrder, AutomationLog } from '@/types';

export interface DashboardData {
  summary: {
    total_revenue: number;
    total_orders: number;
    total_products: number;
    low_stock_count: number;
    pending_payments: number;
    unpaid_amount: number;
  };
  business_health: {
    inventory: number;
    sales: number;
    payment: number;
    automation: number;
  };
  action_center: {
    type: 'WARNING' | 'INFO' | 'SUCCESS';
    title: string;
    description: string;
    action_label: string;
    action_link: string;
  }[];
  recent_orders: SalesOrder[];
  recent_automation: AutomationLog[];
}

export const dashboardService = {
  getStats: () =>
    api.get<ApiResponse<DashboardData>>('/dashboard').then((r) => r.data),
};
