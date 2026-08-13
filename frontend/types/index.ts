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

// ─────────────────────────────────────────────
// Customer
// ─────────────────────────────────────────────

export interface Customer {
  id: number;
  code: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  sales_orders_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CustomerForm {
  code: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

// ─────────────────────────────────────────────
// Sales Order
// ─────────────────────────────────────────────

export type OrderStatus = 'DRAFT' | 'PENDING_PAYMENT' | 'PAID' | 'COMPLETED';

export interface SalesOrderItem {
  id: number;
  sales_order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  subtotal: number;
  product?: Product;
}

export interface SalesOrder {
  id: number;
  order_number: string;
  customer_id: number;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  total: number;
  notes: string | null;
  items_count?: number;
  customer?: Customer;
  items?: SalesOrderItem[];
  payment?: Payment;
  created_at: string;
  updated_at: string;
}

export interface OrderItemForm {
  product_id: number;
  quantity: number;
}

export interface OrderForm {
  customer_id: number | string;
  notes: string;
  items: OrderItemForm[];
}

// ─────────────────────────────────────────────
// Payment (stub — built in Phase 4)
// ─────────────────────────────────────────────

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';
export type PaymentMethod = 'QRIS' | 'BANK_TRANSFER' | 'VIRTUAL_ACCOUNT';

export interface Payment {
  id: number;
  sales_order_id: number;
  transaction_number: string;
  payment_method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

// ─────────────────────────────────────────────
// Purchase Request (Replenishment)
// ─────────────────────────────────────────────

export type PRStatus = 'DRAFT' | 'REQUESTED' | 'COMPLETED';

export interface PurchaseRequestItem {
  id: number;
  purchase_request_id: number;
  product_id: number;
  quantity: number;
  current_stock: number;
  minimum_stock: number;
  product?: Product;
}

export interface PurchaseRequest {
  id: number;
  request_number: string;
  status: PRStatus;
  reason: string | null;
  items?: PurchaseRequestItem[];
  created_at: string;
  updated_at: string;
}

// ─────────────────────────────────────────────
// Automation Log
// ─────────────────────────────────────────────

export interface AutomationLog {
  id: number;
  event: string;
  product_id: number | null;
  action: string;
  reference: string | null;
  triggered_by: string;
  payload: Record<string, unknown> | null;
  product?: Product;
  created_at: string;
}
