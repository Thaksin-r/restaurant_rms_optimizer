export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
export const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws';

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'customer';
  customer_id?: number;
}

export interface MenuItem {
  id: number;
  category_id?: number;
  name: string;
  price: number;
  cost_price?: number;
  prep_time: number;
  image_url?: string;
  is_available: boolean;
  category_name?: string;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface CartItem {
  dish: MenuItem;
  qty: number;
}

export interface OrderItem {
  id: number;
  menu_item_id: number;
  dish_name: string;
  qty: number;
  unit_price: number;
  line_total: number;
}

export interface Order {
  id: number;
  order_type: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  table_id?: number;
  customer_id?: number;
  customer_name?: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  created_at: string;
  closed_at?: string;
  items: OrderItem[];
}

export interface Ingredient {
  id: number;
  name: string;
  unit: string;
  stock: number;
  min_required: number;
  max_capacity: number;
  cost_price: number;
  status: 'NORMAL' | 'LOW' | 'CRITICAL';
}

export interface RecipeLink {
  id: number;
  menu_item_id: number;
  ingredient_id: number;
  dish_name: string;
  ingredient_name: string;
  qty_needed: number;
  unit: string;
}

export interface OptimizationResult {
  capacity_analyzed: number;
  total_available_stock: number;
  max_estimated_profit: number;
  selected_dishes: Array<{
    id: number;
    name: string;
    price: number;
    cost: number;
    profit: number;
    weight: number;
  }>;
  rejected_dishes: Array<{
    id: number;
    name: string;
    price: number;
    cost: number;
    profit: number;
    weight: number;
  }>;
  trending_growth_streak_lis: number;
  profit_margin_ranking_quicksort: Array<{
    id: number;
    name: string;
    margin_pct: number;
    price: number;
    profit: number;
  }>;
  pareto_top_80_percent: Array<{
    id: number;
    name: string;
    orders_sold: number;
    share_pct: number;
    cumulative_pct: number;
  }>;
  pricing_suggestions: Array<{
    id: number;
    name: string;
    action: string;
    recommendation: string;
    suggested_price: number;
  }>;
  discount_suggestions: Array<{
    id: number;
    name: string;
    suggested_discount_pct: number;
    reason: string;
  }>;
  low_stock_alerts: Array<{
    id: number;
    name: string;
    current_stock: number;
    min_required: number;
    unit: string;
    status: string;
    shortage: number;
    suggested_reorder: number;
  }>;
}

// Client API Helper
export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('rms_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'API Request failed';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errorDetail;
    } catch {
      errorDetail = `${response.status} ${response.statusText}`;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

