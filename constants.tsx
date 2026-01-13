
import { User, Role, Category, Supply, Product, StoreConfig, Discount } from './types';

export const INITIAL_USERS: User[] = [
  { id: '1', username: 'admin', name: 'John Admin', role: Role.ADMIN, password: 'password', avatar: 'https://picsum.photos/seed/admin/200' },
  { id: '2', username: 'cashier1', name: 'Alice Smith', role: Role.CASHIER, password: 'password', avatar: 'https://picsum.photos/seed/alice/200' }
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat1', name: 'Coffee', icon: 'coffee' },
  { id: 'cat2', name: 'Pastries', icon: 'bread-slice' },
  { id: 'cat3', name: 'Cold Drinks', icon: 'glass-water' }
];

export const INITIAL_SUPPLIES: Supply[] = [
  { id: 'sup1', name: 'Coffee Beans', unit: 'g', stock: 5000, minStock: 500 },
  { id: 'sup2', name: 'Milk', unit: 'ml', stock: 10000, minStock: 2000 },
  { id: 'sup3', name: 'Paper Cup', unit: 'pcs', stock: 100, minStock: 20 },
  { id: 'sup4', name: 'Flour', unit: 'g', stock: 10000, minStock: 1000 },
  { id: 'sup5', name: 'Sugar', unit: 'g', stock: 2000, minStock: 200 }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod1',
    name: 'Espresso',
    price: 3.50,
    categoryId: 'cat1',
    image: 'https://picsum.photos/seed/espresso/300',
    recipe: [
      { supplyId: 'sup1', amount: 18 },
      { supplyId: 'sup3', amount: 1 }
    ]
  },
  {
    id: 'prod2',
    name: 'Caffe Latte',
    price: 4.50,
    categoryId: 'cat1',
    image: 'https://picsum.photos/seed/latte/300',
    recipe: [
      { supplyId: 'sup1', amount: 18 },
      { supplyId: 'sup2', amount: 200 },
      { supplyId: 'sup3', amount: 1 }
    ]
  },
  {
    id: 'prod3',
    name: 'Croissant',
    price: 2.75,
    categoryId: 'cat2',
    image: 'https://picsum.photos/seed/croissant/300',
    recipe: [
      { supplyId: 'sup4', amount: 100 }
    ]
  }
];

export const INITIAL_DISCOUNTS: Discount[] = [
  { id: 'd1', name: 'None', type: 'FIXED', value: 0 },
  { id: 'd2', name: 'Student (10%)', type: 'PERCENTAGE', value: 10 },
  { id: 'd3', name: 'Senior (20%)', type: 'PERCENTAGE', value: 20 }
];

export const DEFAULT_CONFIG: StoreConfig = {
  name: 'Brew & Bite Co.',
  themeColor: '#4f46e5',
  logo: 'https://picsum.photos/seed/logo/100',
  taxRate: 0.12,
  currency: '$'
};
