import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ===== INTERFACES =====
export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  sku: string;
  image: string;
  artist?: {
    name: string;
    location: string;
  };
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface PaymentInfo {
  method: 'electronic' | 'cash_on_delivery';
  // Electronic payment fields
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  cardholderName?: string;
  // Bank transfer fields
  iban?: string;
  bankName?: string;
  accountHolder?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentInfo: PaymentInfo;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  estimatedDelivery: string;
  trackingNumber?: string;
  notes?: string;
}

// ===== STORE INTERFACE =====
interface OrderStore {
  orders: Order[];
  currentOrder: Order | null;
  
  // Core Actions
  createOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'status' | 'createdAt'>) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  cancelOrder: (orderId: string) => void;
  
  // Getters
  getOrderById: (orderId: string) => Order | undefined;
  getUserOrders: () => Order[];
  getTotalOrders: () => number;
  getOrdersByStatus: (status: Order['status']) => Order[];
  
  // Utilities
  clearOrders: () => void;
  exportOrders: () => string;
}

// ===== ORDER STATUS CONFIGURATION =====
export const ORDER_STATUS_CONFIG = {
  pending: { 
    label: 'In Attesa', 
    color: 'bg-yellow-100 text-yellow-800',
    icon: '⏳'
  },
  confirmed: { 
    label: 'Confermato', 
    color: 'bg-blue-100 text-blue-800',
    icon: '✅'
  },
  processing: { 
    label: 'In Elaborazione', 
    color: 'bg-purple-100 text-purple-800',
    icon: '⚙️'
  },
  shipped: { 
    label: 'Spedito', 
    color: 'bg-indigo-100 text-indigo-800',
    icon: '📦'
  },
  delivered: { 
    label: 'Consegnato', 
    color: 'bg-green-100 text-green-800',
    icon: '🎉'
  },
  cancelled: { 
    label: 'Annullato', 
    color: 'bg-red-100 text-red-800',
    icon: '❌'
  }
} as const;

// ===== UTILITY FUNCTIONS =====
const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substr(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

const generateTrackingNumber = (orderNumber: string): string => {
  return `TRK${orderNumber.replace('ORD-', '')}`;
};

const calculateEstimatedDelivery = (days: number = 3): string => {
  const delivery = new Date();
  delivery.setDate(delivery.getDate() + days);
  return delivery.toISOString();
};

// ===== MAIN STORE =====
export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [],
      currentOrder: null,

      createOrder: async (orderData) => {
        const orderNumber = generateOrderNumber();
        const estimatedDelivery = calculateEstimatedDelivery();
        
        const newOrder: Order = {
          id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          orderNumber,
          ...orderData,
          status: 'pending',
          createdAt: new Date().toISOString(),
          estimatedDelivery,
          trackingNumber: generateTrackingNumber(orderNumber),
        };

        // Update local state immediately
        set((state) => ({
          orders: [newOrder, ...state.orders],
          currentOrder: newOrder
        }));

        // Attempt to save to server
        try {
          const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(newOrder)
          });

          if (!response.ok) {
            throw new Error('Errore nella creazione dell\'ordine');
          }

          const savedOrder = await response.json();
          
          set((state) => ({
            orders: state.orders.map(order => 
              order.id === newOrder.id ? savedOrder : order
            ),
            currentOrder: savedOrder
          }));

          return savedOrder;
        } catch (error) {
          console.error('Errore nel salvataggio ordine:', error);
          // Keep local order even if API fails
          return newOrder;
        }
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => ({
          orders: state.orders.map(order =>
            order.id === orderId ? { ...order, status } : order
          ),
          currentOrder: state.currentOrder?.id === orderId 
            ? { ...state.currentOrder, status }
            : state.currentOrder
        }));
      },

      cancelOrder: (orderId) => {
        set((state) => ({
          orders: state.orders.map(order =>
            order.id === orderId 
              ? { ...order, status: 'cancelled' as const }
              : order
          ),
          currentOrder: state.currentOrder?.id === orderId 
            ? { ...state.currentOrder, status: 'cancelled' as const }
            : state.currentOrder
        }));
      },

      getOrderById: (orderId) => {
        return get().orders.find(order => order.id === orderId);
      },

      getUserOrders: () => {
        return get().orders.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },

      getTotalOrders: () => {
        return get().orders.length;
      },

      getOrdersByStatus: (status) => {
        return get().orders.filter(order => order.status === status);
      },

      clearOrders: () => {
        set({ orders: [], currentOrder: null });
      },

      exportOrders: () => {
        const orders = get().orders;
        return JSON.stringify(orders, null, 2);
      }
    }),
    {
      name: 'artistic-orders-storage',
      partialize: (state) => ({ 
        orders: state.orders,
        currentOrder: state.currentOrder 
      }),
    }
  )
);
