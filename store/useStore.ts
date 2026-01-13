
import { useState, useEffect, useCallback } from 'react';
import { User, Category, Supply, Product, Order, Shift, StoreConfig, Discount, Role } from '../types';
import { INITIAL_USERS, INITIAL_CATEGORIES, INITIAL_SUPPLIES, INITIAL_PRODUCTS, INITIAL_DISCOUNTS, DEFAULT_CONFIG } from '../constants';

export const useStore = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('omni_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('omni_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('omni_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [supplies, setSupplies] = useState<Supply[]>(() => {
    const saved = localStorage.getItem('omni_supplies');
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('omni_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('omni_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [shifts, setShifts] = useState<Shift[]>(() => {
    const saved = localStorage.getItem('omni_shifts');
    return saved ? JSON.parse(saved) : [];
  });

  const [config, setConfig] = useState<StoreConfig>(() => {
    const saved = localStorage.getItem('omni_config');
    return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
  });

  const [discounts, setDiscounts] = useState<Discount[]>(() => {
    const saved = localStorage.getItem('omni_discounts');
    return saved ? JSON.parse(saved) : INITIAL_DISCOUNTS;
  });

  const currentShift = shifts.find(s => s.cashierId === currentUser?.id && s.status === 'OPEN');

  // Persistence
  useEffect(() => {
    localStorage.setItem('omni_user', JSON.stringify(currentUser));
    localStorage.setItem('omni_users', JSON.stringify(users));
    localStorage.setItem('omni_categories', JSON.stringify(categories));
    localStorage.setItem('omni_supplies', JSON.stringify(supplies));
    localStorage.setItem('omni_products', JSON.stringify(products));
    localStorage.setItem('omni_orders', JSON.stringify(orders));
    localStorage.setItem('omni_shifts', JSON.stringify(shifts));
    localStorage.setItem('omni_config', JSON.stringify(config));
    localStorage.setItem('omni_discounts', JSON.stringify(discounts));
  }, [currentUser, users, categories, supplies, products, orders, shifts, config, discounts]);

  const login = (username: string, password: string): boolean => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const startShift = (startingCash: number) => {
    if (!currentUser) return;
    const newShift: Shift = {
      id: Math.random().toString(36).substr(2, 9),
      cashierId: currentUser.id,
      startTime: Date.now(),
      startingCash,
      totalSales: 0,
      orderCount: 0,
      status: 'OPEN'
    };
    setShifts([...shifts, newShift]);
  };

  const endShift = (endingCash: number) => {
    if (!currentShift) return;
    setShifts(shifts.map(s => 
      s.id === currentShift.id 
        ? { ...s, status: 'CLOSED' as const, endTime: Date.now(), endingCash } 
        : s
    ));
    logout();
  };

  const addOrder = (order: Omit<Order, 'id' | 'timestamp' | 'shiftId'>) => {
    if (!currentShift) return;
    const newOrder: Order = {
      ...order,
      id: `ORD-${Date.now()}`,
      timestamp: Date.now(),
      shiftId: currentShift.id
    };

    // Update Supplies based on recipes
    const updatedSupplies = [...supplies];
    order.items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        product.recipe.forEach(ri => {
          const supplyIndex = updatedSupplies.findIndex(s => s.id === ri.supplyId);
          if (supplyIndex !== -1) {
            updatedSupplies[supplyIndex].stock -= ri.amount * item.quantity;
          }
        });
      }
    });

    setSupplies(updatedSupplies);
    setOrders([...orders, newOrder]);
    
    // Update Shift Metrics
    setShifts(shifts.map(s => 
      s.id === currentShift.id 
        ? { ...s, totalSales: s.totalSales + newOrder.total, orderCount: s.orderCount + 1 }
        : s
    ));
  };

  return {
    currentUser, login, logout,
    users, setUsers,
    categories, setCategories,
    supplies, setSupplies,
    products, setProducts,
    orders, setOrders,
    shifts, setShifts,
    currentShift, startShift, endShift,
    config, setConfig,
    discounts, setDiscounts,
    addOrder
  };
};
