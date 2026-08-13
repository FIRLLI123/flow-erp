// ─────────────────────────────────────────────
// API Response Types
// ─────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: {
    data: T[];
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

// ─────────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────────

export interface HealthData {
  app: string;
  version: string;
  env: string;
}
