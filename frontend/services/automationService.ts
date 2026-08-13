import api from '@/lib/api';
import type { ApiResponse, AutomationLog } from '@/types';

export const automationService = {
  getLogs: () =>
    api.get<ApiResponse<AutomationLog[]>>('/automation-logs').then((r) => r.data),
};
