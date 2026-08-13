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

// ─────────────────────────────────────────────
// Category
// ─────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
  description: string | null;
  products_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryForm {
  name: string;
  description: string;
}

// ─────────────────────────────────────────────
// Product
// ─────────────────────────────────────────────

export type StockStatus = 'HEALTHY' | 'LOW_STOCK';

export interface Product {
  id: number;
  category_id: number | null;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  minimum_stock: number;
  status: 'active' | 'inactive';
  stock_status: StockStatus;
  is_low_stock: boolean;
  category?: Category;
  stock_movements?: StockMovement[];
  created_at: string;
  updated_at: string;
}

export interface ProductForm {
  category_id: string | number | null;
  sku: string;
  name: string;
  description: string;
  price: string | number;
  stock: string | number;
  minimum_stock: string | number;
  status: 'active' | 'inactive';
}

// ─────────────────────────────────────────────
// Stock Movement
// ─────────────────────────────────────────────

export type MovementType = 'IN' | 'OUT' | 'ADJUSTMENT';

export interface StockMovement {
  id: number;
  product_id: number;
  type: MovementType;
  quantity: number;
  reference_type: string | null;
  reference_id: number | null;
  notes: string | null;
  created_at: string;
}
