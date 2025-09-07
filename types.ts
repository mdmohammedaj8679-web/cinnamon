export type UserRole = 'manager' | 'waiter';

export interface User {
  id: string;
  name: string;
  pin: string;
  role: UserRole;
}

export interface MenuItemOption {
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description?: string;
  options?: MenuItemOption[];
  manualPrice?: boolean;
}

export interface MenuCategory {
  name: string;
  items: MenuItem[];
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  status: 'ordered' | 'voided';
  note?: string; // For void reason or special requests
  manualPrice?: boolean;
}

export type OrderStatus = 'pending' | 'paid' | 'voided';

export interface Order {
  orderId: string;
  displayId: string; // User-friendly ID like DDMM-XX
  tableId: string;
  createdBy: string;
  createdAt: number; // timestamp
  closedAt?: number; // timestamp
  items: OrderItem[];
  status: OrderStatus;
  discount: number; // percentage
  paymentMethod?: 'cash' | 'online';
  voidReason?: string;
}

export interface Table {
  id: string;
  name: string;
  type: 'table' | 'room';
  status: 'vacant' | 'occupied';
  activeOrderId?: string;
}

export type ExpenseCategory = 'Vegetable' | 'Dairy' | 'Alcohol' | 'Other';

export interface Expense {
    id: string;
    date: string; // YYYY-MM-DD
    category: ExpenseCategory;
    amount: number;
    itemName?: string;
}

export interface AppState {
  users: User[];
  user: User | null;
  tables: Table[];
  menu: MenuCategory[];
  orders: Record<string, Order>; // Indexed by orderId
  expenses: Expense[];
}