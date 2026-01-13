
export enum Role {
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER'
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
  password?: string;
  avatar?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Supply {
  id: string;
  name: string;
  unit: string; // 'grams', 'ml', 'pcs', 'kg'
  stock: number;
  minStock: number;
}

export interface RecipeItem {
  supplyId: string;
  amount: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  image: string;
  recipe: RecipeItem[];
}

export interface OrderItem {
  productId: string;
  quantity: number;
  priceAtSale: number;
}

export interface Order {
  id: string;
  timestamp: number;
  cashierId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentType: 'CASH' | 'DIGITAL';
  shiftId: string;
}

export interface Shift {
  id: string;
  cashierId: string;
  startTime: number;
  endTime?: number;
  startingCash: number;
  endingCash?: number;
  totalSales: number;
  orderCount: number;
  status: 'OPEN' | 'CLOSED';
}

export interface StoreConfig {
  name: string;
  themeColor: string;
  logo: string;
  taxRate: number; // e.g. 0.12 for 12%
  currency: string;
}

export interface Discount {
  id: string;
  name: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
}
