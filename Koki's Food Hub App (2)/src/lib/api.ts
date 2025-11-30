// API Configuration
// Build-time environment variable (Vite): VITE_API_BASE
// Fallback order: VITE_API_BASE -> VITE_API_URL (legacy) -> localhost dev URL
const API_BASE_URL = (import.meta as any)?.env?.VITE_API_BASE || (import.meta as any)?.env?.VITE_API_URL || 'http://127.0.0.1:8000';

// Check if API is configured
const isApiConfigured = () => {
  return typeof API_BASE_URL === 'string' && API_BASE_URL.length > 0 && API_BASE_URL !== 'undefined';
};

// Get stored auth token
const getAuthToken = () => {
  try {
    return localStorage.getItem('auth_token');
  } catch {
    return null;
  }
};

// Types
export type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
  created_at?: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  reorder_level: number;
  last_updated?: string;
};

export type Order = {
  id: string;
  items: any[];
  subtotal: number;
  tax: number;
  total: number;
  payment_method: string;
  created_at?: string;
};

// Generic fetch wrapper
async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  if (!isApiConfigured()) {
    throw new Error('API not configured');
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options?.headers,
  };

  // Add auth token for protected endpoints (POST, PUT, DELETE)
  if (options?.method && ['POST', 'PUT', 'DELETE'].includes(options.method)) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  // Mask token for logs
  const safeHeaders = { ...headers } as any;
  if (safeHeaders.Authorization) safeHeaders.Authorization = '[REDACTED]';

  console.debug('[apiRequest] ->', { endpoint, method: options?.method || 'GET', headers: safeHeaders, body: options?.body });

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    let parsed: any = null;
    const text = await response.text().catch(() => null);
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch (e) {
      parsed = text;
    }

    if (!response.ok) {
      console.error('[apiRequest] <-- error', { endpoint, status: response.status, body: parsed });
      const message = parsed && parsed.message ? parsed.message : `HTTP error ${response.status}`;
      throw new Error(message);
    }

    console.debug('[apiRequest] <-- success', { endpoint, status: response.status, body: parsed });

    return parsed as T;
  } catch (err: any) {
    console.error('[apiRequest] request failed', { endpoint, error: err?.message || err });
    throw err;
  }
}

// Menu Items Functions
export async function getMenuItems(): Promise<MenuItem[]> {
  if (!isApiConfigured()) {
    return [];
  }

  try {
    const data = await apiRequest<{ success: boolean; data: MenuItem[] }>('/menu-items.php');
    return data.data || [];
  } catch (error) {
    console.error('Error fetching menu items:', error);
    return [];
  }
}

export async function addMenuItem(item: Omit<MenuItem, 'id' | 'created_at'>): Promise<MenuItem> {
  const data = await apiRequest<{ success: boolean; data: MenuItem }>('/menu-items.php', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return data.data;
}

export async function deleteMenuItem(id: string): Promise<void> {
  await apiRequest('/menu-items.php', {
    method: 'DELETE',
    body: JSON.stringify({ id }),
  });
}

export async function updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem> {
  const data = await apiRequest<{ success: boolean; data: MenuItem }>('/menu-items.php', {
    method: 'PUT',
    body: JSON.stringify({ id, ...updates }),
  });
  return data.data;
}

// Inventory Functions
export async function getInventoryItems(): Promise<InventoryItem[]> {
  if (!isApiConfigured()) {
    return [];
  }

  try {
    const data = await apiRequest<{ success: boolean; data: InventoryItem[] }>('/inventory.php');
    return data.data || [];
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    return [];
  }
}

export async function addInventoryItem(item: Omit<InventoryItem, 'id' | 'last_updated'>): Promise<InventoryItem> {
  const data = await apiRequest<{ success: boolean; data: InventoryItem }>('/inventory.php', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return data.data;
}

export async function updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<InventoryItem> {
  const data = await apiRequest<{ success: boolean; data: InventoryItem }>('/inventory.php', {
    method: 'PUT',
    body: JSON.stringify({ id, ...updates }),
  });
  return data.data;
}

export async function deleteInventoryItem(id: string): Promise<void> {
  await apiRequest('/inventory.php', {
    method: 'DELETE',
    body: JSON.stringify({ id }),
  });
}

// Orders Functions
export async function getOrders(): Promise<Order[]> {
  if (!isApiConfigured()) {
    return [];
  }

  try {
    const data = await apiRequest<{ success: boolean; data: Order[] }>('/orders.php');
    return data.data || [];
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
}

export async function addOrder(order: Omit<Order, 'id' | 'created_at'>): Promise<Order> {
  const data = await apiRequest<{ success: boolean; data: Order }>('/orders.php', {
    method: 'POST',
    body: JSON.stringify(order),
  });
  return data.data;
}

export async function getOrderById(id: string): Promise<Order> {
  const data = await apiRequest<{ success: boolean; data: Order }>(`/orders.php?id=${id}`);
  return data.data;
}

// Auth Functions
export async function login(username: string, password: string): Promise<{ token: string }> {
  console.debug('[login] attempting', { username });
  const data = await apiRequest<{ success: boolean; token: string }>('/auth.php', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  
  if (data && (data as any).token) {
    localStorage.setItem('auth_token', (data as any).token);
    console.debug('[login] success, token stored (masked)');
    return { token: (data as any).token };
  }
  console.warn('[login] unexpected response', data);
  throw new Error((data as any).message || 'Login failed');
}

export async function register(name: string, email: string, password: string): Promise<{ success: boolean; data?: any; message?: string }> {
  if (!isApiConfigured()) {
    return { success: false, message: 'API not configured' };
  }

  try {
      console.debug('[register] sending', { name, email });
      const res = await fetch(`${API_BASE_URL}/register.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json().catch(() => null);
      console.debug('[register] response', { status: res.status, body: data });
      return { success: res.ok && data && data.success, data, message: data?.message };
  } catch (err: any) {
    return { success: false, message: err.message || 'Network error' };
  }
}

export function logout(): void {
  localStorage.removeItem('auth_token');
}

export function getToken(): string | null {
  return getAuthToken();
}

export function isLoggedIn(): boolean {
  return !!getAuthToken();
}

// Validate stored token by calling backend me endpoint
export async function validateToken(): Promise<{ success: boolean; data?: any; message?: string }> {
  if (!isApiConfigured()) return { success: false, message: 'API not configured' };
  const token = getAuthToken();
  if (!token) return { success: false, message: 'no token' };

  try {
    const res = await fetch(`${API_BASE_URL}/me.php`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    return data;
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

// POS-specific functions
export type POSStats = {
  total_orders: number;
  total_sales: number;
  avg_order_value: number;
  total_tax: number;
};

export async function createPOSOrder(order: Omit<Order, 'id' | 'created_at'>): Promise<{ data: Order; receipt: string }> {
  // POST to orders endpoint (backend persists orders at /orders.php)
  const data = await apiRequest<{ success: boolean; data: Order; receipt?: string }>('/orders.php', {
    method: 'POST',
    body: JSON.stringify(order),
  });
  return { data: data.data, receipt: data.receipt || '' };
}

export async function getPOSStats(): Promise<POSStats> {
  // Compute stats from orders list since backend doesn't expose a stats endpoint
  const orders = await getOrders();
  const total_orders = orders.length;
  const total_sales = orders.reduce((s, o) => s + (o.total || 0), 0);
  const total_tax = orders.reduce((s, o) => s + (o.tax || 0), 0);
  const avg_order_value = total_orders > 0 ? total_sales / total_orders : 0;
  return { total_orders, total_sales, avg_order_value, total_tax };
}

export async function getPOSOrderHistory(limit: number = 50): Promise<Order[]> {
  const orders = await getOrders();
  return orders.slice(0, limit);
}