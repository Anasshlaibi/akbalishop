import { useState, useEffect } from 'react';
import { Order, OrderStatus, CreateOrderPayload, Product } from '../types';
import { orderService } from '../services/orderService';
import { authService, AdminState } from '../services/authService';

export function useOrders(catalogProducts?: Product[]) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await orderService.getOrders();
      setOrders(data);
    } catch (err) {
      console.error('useOrders fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Orders hold customer details, so only a signed-in admin loads them.
  useEffect(() => {
    const sync = (admin: AdminState) => {
      if (admin) {
        fetchOrders();
      } else {
        setOrders([]);
        setIsLoading(false);
      }
    };
    sync(authService.getCurrentAdmin());
    return authService.subscribe(sync);
  }, []);

  const createOrder = async (payload: CreateOrderPayload): Promise<Order> => {
    const created = await orderService.createOrder(payload, catalogProducts);
    setOrders(prev => [created, ...prev]);
    return created;
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    await orderService.updateOrderStatus(id, status);
    setOrders(prev => prev.map(o => (o.id === id ? { ...o, status } : o)));
  };

  return {
    orders,
    isLoading,
    createOrder,
    updateOrderStatus,
    refreshOrders: fetchOrders
  };
}
