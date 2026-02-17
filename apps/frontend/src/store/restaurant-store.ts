import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'out_of_service';
export type TableShape = 'rectangular' | 'circular' | 'square';
export type OrderStatus = 'draft' | 'active' | 'kitchen' | 'ready' | 'served' | 'billing' | 'paid' | 'cancelled';
export type OrderItemStatus = 'ordered' | 'preparing' | 'ready' | 'served' | 'cancelled';
export type PreparationZone = 'kitchen' | 'bar' | 'desserts' | 'grill';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'digital';

export interface RestaurantArea {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  color: string;
  icon: string;
  isActive: boolean;
}

export interface RestaurantTable {
  id: string;
  areaId: string;
  tableNumber: string;
  name?: string;
  capacity: number;
  minCapacity: number;
  shape: TableShape;
  status: TableStatus;
  currentOrderId?: string;
  currentCustomerCount: number;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  isReservable: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  preparationZone: PreparationZone;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductModifier {
  id: string;
  name: string;
  type: 'add' | 'remove' | 'extra' | 'choice';
  priceAdjustment: number;
  isRequired: boolean;
  options: ModifierOption[];
}

export interface ModifierOption {
  id: string;
  name: string;
  priceAdjustment: number;
  isDefault: boolean;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  preparationTime: number;
  preparationZone: PreparationZone;
  isAvailable: boolean;
  modifiers: ProductModifier[];
  allergens?: string[];
  calories?: number;
}

export interface OrderItemModification {
  modifierId: string;
  modifierName: string;
  optionId?: string;
  optionName: string;
  priceAdjustment: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productCategory: string;
  quantity: number;
  unitPrice: number;
  modifications: OrderItemModification[];
  specialInstructions?: string;
  status: OrderItemStatus;
  preparationZone: PreparationZone;
  orderedAt: Date;
  startedPreparingAt?: Date;
  readyAt?: Date;
  servedAt?: Date;
  splitId?: string;
}

export interface OrderSplit {
  id: string;
  splitNumber: number;
  name: string;
  status: 'open' | 'paid';
  paymentMethod?: PaymentMethod;
  subtotal: number;
  taxAmount: number;
  tipAmount: number;
  totalAmount: number;
  paidAmount: number;
  itemIds: string[];
}

export interface RestaurantOrder {
  id: string;
  orderNumber: string;
  tableId: string;
  tableNumber: string;
  waiterId: string;
  waiterName: string;
  customerId?: string;
  status: OrderStatus;
  orderType: 'dine_in' | 'takeout' | 'delivery';
  customerCount: number;
  notes?: string;
  specialInstructions?: string;
  items: OrderItem[];
  splits: OrderSplit[];
  isSplit: boolean;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  tipAmount: number;
  serviceCharge: number;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
  openedAt: Date;
  kitchenSentAt?: Date;
  readyAt?: Date;
  servedAt?: Date;
  closedAt?: Date;
}

export interface KitchenTicket {
  id: string;
  orderId: string;
  orderNumber: string;
  tableNumber: string;
  zone: PreparationZone;
  items: OrderItem[];
  notes?: string;
  priority: 'low' | 'normal' | 'rush';
  status: 'pending' | 'preparing' | 'ready';
  createdAt: Date;
  acknowledgedAt?: Date;
  completedAt?: Date;
}

export interface Reservation {
  id: string;
  reservationNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  tableId: string;
  guestCount: number;
  reservationDate: string;
  reservationTime: string;
  durationMinutes: number;
  status: 'confirmed' | 'seated' | 'cancelled' | 'no_show';
  specialRequests?: string;
  confirmedAt: Date;
  seatedAt?: Date;
}

interface RestaurantStoreState {
  // Data
  areas: RestaurantArea[];
  tables: RestaurantTable[];
  menuCategories: MenuCategory[];
  menuItems: MenuItem[];
  orders: RestaurantOrder[];
  kitchenTickets: KitchenTicket[];
  reservations: Reservation[];
  
  // UI State
  selectedTable: RestaurantTable | null;
  activeOrder: RestaurantOrder | null;
  activeView: 'tables' | 'orders' | 'kitchen' | 'billing' | 'reservations';
  kitchenFilter: PreparationZone | 'all';
  
  // Config
  taxRate: number;
  defaultTipPercentage: number;
  serviceChargePercentage: number;
  
  // Table actions
  selectTable: (table: RestaurantTable | null) => void;
  updateTableStatus: (tableId: string, status: TableStatus) => void;
  occupyTable: (tableId: string, customerCount: number, waiterName: string) => RestaurantOrder;
  freeTable: (tableId: string) => void;
  
  // Order actions
  createOrder: (tableId: string, customerCount: number, waiterName: string) => RestaurantOrder;
  setActiveOrder: (order: RestaurantOrder | null) => void;
  addItemToOrder: (orderId: string, item: Omit<OrderItem, 'id' | 'orderedAt' | 'status'>) => void;
  updateItemQuantity: (orderId: string, itemId: string, quantity: number) => void;
  removeItemFromOrder: (orderId: string, itemId: string) => void;
  updateItemStatus: (orderId: string, itemId: string, status: OrderItemStatus) => void;
  sendToKitchen: (orderId: string) => KitchenTicket[];
  updateOrderTip: (orderId: string, tipAmount: number) => void;
  applyDiscount: (orderId: string, discountAmount: number) => void;
  closeOrder: (orderId: string, paymentMethod: PaymentMethod) => void;
  
  // Split bill actions
  splitBill: (orderId: string, splitCount: number) => void;
  assignItemToSplit: (orderId: string, itemId: string, splitId: string) => void;
  paySplit: (orderId: string, splitId: string, paymentMethod: PaymentMethod, amount: number) => void;
  
  // Kitchen actions
  setKitchenFilter: (filter: PreparationZone | 'all') => void;
  acknowledgeTicket: (ticketId: string) => void;
  markTicketReady: (ticketId: string) => void;
  updateKitchenItemStatus: (ticketId: string, itemId: string, status: OrderItemStatus) => void;
  
  // Reservation actions
  createReservation: (reservation: Omit<Reservation, 'id' | 'reservationNumber' | 'confirmedAt' | 'status'>) => void;
  updateReservationStatus: (reservationId: string, status: Reservation['status']) => void;
  cancelReservation: (reservationId: string) => void;
  
  // View actions
  setActiveView: (view: RestaurantStoreState['activeView']) => void;
  
  // Computed
  getTablesByArea: (areaId: string) => RestaurantTable[];
  getActiveOrders: () => RestaurantOrder[];
  getKitchenOrders: () => RestaurantOrder[];
  getPendingKitchenItems: () => { order: RestaurantOrder; item: OrderItem }[];
  getTodayReservations: () => Reservation[];
  getOrderByTable: (tableId: string) => RestaurantOrder | undefined;
}

// Initial empty state - NO DEMO DATA
// All data should be loaded from API or created by user



// Store implementation
export const useRestaurantStore = create<RestaurantStoreState>()(
  persist(
    (set, get) => ({
      // Initial data - EMPTY (no demo data)
      areas: [],
      tables: [],
      menuCategories: [],
      menuItems: [],
      orders: [],
      kitchenTickets: [],
      reservations: [],
      
      // UI State
      selectedTable: null,
      activeOrder: null,
      activeView: 'tables',
      kitchenFilter: 'all',
      
      // Config
      taxRate: 0.16,
      defaultTipPercentage: 10,
      serviceChargePercentage: 0,
      
      // Table actions
      selectTable: (table) => set({ selectedTable: table }),
      
      updateTableStatus: (tableId, status) => set((state) => ({
        tables: state.tables.map(t => t.id === tableId ? { ...t, status } : t),
      })),
      
      occupyTable: (tableId, customerCount, waiterName) => {
        const order = get().createOrder(tableId, customerCount, waiterName);
        set((state) => ({
          tables: state.tables.map(t => t.id === tableId ? {
            ...t,
            status: 'occupied' as TableStatus,
            currentOrderId: order.id,
            currentCustomerCount: customerCount,
          } : t),
        }));
        return order;
      },
      
      freeTable: (tableId) => set((state) => ({
        tables: state.tables.map(t => t.id === tableId ? {
          ...t,
          status: 'cleaning' as TableStatus,
          currentOrderId: undefined,
          currentCustomerCount: 0,
        } : t),
      })),
      
      // Order actions
      createOrder: (tableId, customerCount, waiterName) => {
        const table = get().tables.find(t => t.id === tableId);
        const orderNumber = `ORD-${String(get().orders.length + 1).padStart(3, '0')}`;
        
        const order: RestaurantOrder = {
          id: `order-${Date.now()}`,
          orderNumber,
          tableId,
          tableNumber: table?.tableNumber || '',
          waiterId: 'current-waiter',
          waiterName,
          status: 'active',
          orderType: 'dine_in',
          customerCount,
          items: [],
          splits: [],
          isSplit: false,
          subtotal: 0,
          discountAmount: 0,
          taxAmount: 0,
          tipAmount: 0,
          serviceCharge: 0,
          totalAmount: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
          openedAt: new Date(),
        };
        
        set((state) => ({
          orders: [...state.orders, order],
          activeOrder: order,
        }));
        
        return order;
      },
      
      setActiveOrder: (order) => set({ activeOrder: order }),
      
      addItemToOrder: (orderId, itemData) => {
        const newItem: OrderItem = {
          ...itemData,
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          status: 'ordered',
          orderedAt: new Date(),
        };
        
        set((state) => {
          const updatedOrders = state.orders.map(o => {
            if (o.id !== orderId) return o;
            
            const items = [...o.items, newItem];
            const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
            const taxAmount = subtotal * state.taxRate;
            const totalAmount = subtotal - o.discountAmount + taxAmount + o.tipAmount + o.serviceCharge;
            
            return { ...o, items, subtotal, taxAmount, totalAmount, updatedAt: new Date() };
          });
          
          const activeOrder = state.activeOrder?.id === orderId 
            ? updatedOrders.find(o => o.id === orderId) || null 
            : state.activeOrder;
          
          return { orders: updatedOrders, activeOrder };
        });
      },
      
      updateItemQuantity: (orderId, itemId, quantity) => set((state) => {
        const updatedOrders = state.orders.map(o => {
          if (o.id !== orderId) return o;
          
          const items = quantity > 0 
            ? o.items.map(i => i.id === itemId ? { ...i, quantity } : i)
            : o.items.filter(i => i.id !== itemId);
          
          const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
          const taxAmount = subtotal * state.taxRate;
          const totalAmount = subtotal - o.discountAmount + taxAmount + o.tipAmount + o.serviceCharge;
          
          return { ...o, items, subtotal, taxAmount, totalAmount, updatedAt: new Date() };
        });
        
        const activeOrder = state.activeOrder?.id === orderId 
          ? updatedOrders.find(o => o.id === orderId) || null 
          : state.activeOrder;
        
        return { orders: updatedOrders, activeOrder };
      }),
      
      removeItemFromOrder: (orderId, itemId) => get().updateItemQuantity(orderId, itemId, 0),
      
      updateItemStatus: (orderId, itemId, status) => set((state) => ({
        orders: state.orders.map(o => o.id === orderId ? {
          ...o,
          items: o.items.map(i => i.id === itemId ? { 
            ...i, 
            status,
            startedPreparingAt: status === 'preparing' ? new Date() : i.startedPreparingAt,
            readyAt: status === 'ready' ? new Date() : i.readyAt,
            servedAt: status === 'served' ? new Date() : i.servedAt,
          } : i),
          updatedAt: new Date(),
        } : o),
      })),
      
      sendToKitchen: (orderId) => {
        const order = get().orders.find(o => o.id === orderId);
        if (!order) return [];
        
        const itemsByZone: Record<PreparationZone, OrderItem[]> = {
          kitchen: [],
          bar: [],
          desserts: [],
          grill: [],
        };
        
        order.items.filter(i => i.status === 'ordered').forEach(item => {
          itemsByZone[item.preparationZone].push(item);
        });
        
        const newTickets: KitchenTicket[] = [];
        
        Object.entries(itemsByZone).forEach(([zone, items]) => {
          if (items.length > 0) {
            newTickets.push({
              id: `ticket-${Date.now()}-${zone}`,
              orderId,
              orderNumber: order.orderNumber,
              tableNumber: order.tableNumber,
              zone: zone as PreparationZone,
              items,
              priority: 'normal',
              status: 'pending',
              createdAt: new Date(),
            });
          }
        });
        
        set((state) => ({
          orders: state.orders.map(o => o.id === orderId ? {
            ...o,
            status: 'kitchen',
            kitchenSentAt: new Date(),
            updatedAt: new Date(),
          } : o),
          kitchenTickets: [...state.kitchenTickets, ...newTickets],
        }));
        
        return newTickets;
      },
      
      updateOrderTip: (orderId, tipAmount) => set((state) => ({
        orders: state.orders.map(o => o.id === orderId ? {
          ...o,
          tipAmount,
          totalAmount: o.subtotal - o.discountAmount + o.taxAmount + tipAmount + o.serviceCharge,
          updatedAt: new Date(),
        } : o),
      })),
      
      applyDiscount: (orderId, discountAmount) => set((state) => ({
        orders: state.orders.map(o => o.id === orderId ? {
          ...o,
          discountAmount,
          totalAmount: o.subtotal - discountAmount + o.taxAmount + o.tipAmount + o.serviceCharge,
          updatedAt: new Date(),
        } : o),
      })),
      
      closeOrder: (orderId, paymentMethod) => {
        const order = get().orders.find(o => o.id === orderId);
        if (order) {
          get().freeTable(order.tableId);
          set((state) => ({
            orders: state.orders.map(o => o.id === orderId ? {
              ...o,
              status: 'paid',
              closedAt: new Date(),
              updatedAt: new Date(),
            } : o),
            activeOrder: null,
            selectedTable: null,
          }));
        }
      },
      
      // Split bill actions
      splitBill: (orderId, splitCount) => set((state) => ({
        orders: state.orders.map(o => {
          if (o.id !== orderId) return o;
          
          const splits: OrderSplit[] = Array.from({ length: splitCount }, (_, i) => ({
            id: `split-${Date.now()}-${i}`,
            splitNumber: i + 1,
            name: `Cuenta ${i + 1}`,
            status: 'open',
            subtotal: 0,
            taxAmount: 0,
            tipAmount: 0,
            totalAmount: 0,
            paidAmount: 0,
            itemIds: [],
          }));
          
          return { ...o, splits, isSplit: true, updatedAt: new Date() };
        }),
      })),
      
      assignItemToSplit: (orderId, itemId, splitId) => set((state) => ({
        orders: state.orders.map(o => {
          if (o.id !== orderId) return o;
          
          const updatedItems = o.items.map(i => i.id === itemId ? { ...i, splitId } : i);
          const updatedSplits = o.splits.map(s => {
            const splitItems = updatedItems.filter(i => i.splitId === s.id);
            const subtotal = splitItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
            const taxAmount = subtotal * state.taxRate;
            return {
              ...s,
              itemIds: splitItems.map(i => i.id),
              subtotal,
              taxAmount,
              totalAmount: subtotal + taxAmount + s.tipAmount,
            };
          });
          
          return { ...o, items: updatedItems, splits: updatedSplits, updatedAt: new Date() };
        }),
      })),
      
      paySplit: (orderId, splitId, paymentMethod, amount) => set((state) => ({
        orders: state.orders.map(o => {
          if (o.id !== orderId) return o;
          
          const updatedSplits = o.splits.map(s => s.id === splitId ? {
            ...s,
            status: 'paid' as const,
            paymentMethod,
            paidAmount: amount,
          } : s);
          
          const allPaid = updatedSplits.every(s => s.status === 'paid');
          
          return {
            ...o,
            splits: updatedSplits,
            status: allPaid ? 'paid' : o.status,
            closedAt: allPaid ? new Date() : o.closedAt,
            updatedAt: new Date(),
          };
        }),
      })),
      
      // Kitchen actions
      setKitchenFilter: (filter) => set({ kitchenFilter: filter }),
      
      acknowledgeTicket: (ticketId) => set((state) => ({
        kitchenTickets: state.kitchenTickets.map(t => t.id === ticketId ? {
          ...t,
          status: 'preparing',
          acknowledgedAt: new Date(),
        } : t),
      })),
      
      markTicketReady: (ticketId) => set((state) => ({
        kitchenTickets: state.kitchenTickets.map(t => t.id === ticketId ? {
          ...t,
          status: 'ready',
          completedAt: new Date(),
        } : t),
      })),
      
      updateKitchenItemStatus: (ticketId, itemId, status) => {
        const ticket = get().kitchenTickets.find(t => t.id === ticketId);
        if (ticket) {
          get().updateItemStatus(ticket.orderId, itemId, status);
        }
        
        set((state) => ({
          kitchenTickets: state.kitchenTickets.map(t => t.id === ticketId ? {
            ...t,
            items: t.items.map(i => i.id === itemId ? { ...i, status } : i),
          } : t),
        }));
      },
      
      // Reservation actions
      createReservation: (reservationData) => {
        const reservationNumber = `RES-${String(get().reservations.length + 1).padStart(4, '0')}`;
        
        const reservation: Reservation = {
          ...reservationData,
          id: `res-${Date.now()}`,
          reservationNumber,
          status: 'confirmed',
          confirmedAt: new Date(),
        };
        
        set((state) => ({
          reservations: [...state.reservations, reservation],
        }));
      },
      
      updateReservationStatus: (reservationId, status) => set((state) => ({
        reservations: state.reservations.map(r => r.id === reservationId ? {
          ...r,
          status,
          seatedAt: status === 'seated' ? new Date() : r.seatedAt,
        } : r),
      })),
      
      cancelReservation: (reservationId) => set((state) => ({
        reservations: state.reservations.map(r => r.id === reservationId ? {
          ...r,
          status: 'cancelled',
        } : r),
      })),
      
      // View actions
      setActiveView: (view) => set({ activeView: view }),
      
      // Computed
      getTablesByArea: (areaId) => get().tables.filter(t => t.areaId === areaId),
      
      getActiveOrders: () => get().orders.filter(o => ['active', 'kitchen', 'ready', 'served'].includes(o.status)),
      
      getKitchenOrders: () => get().orders.filter(o => o.status === 'kitchen'),
      
      getPendingKitchenItems: () => {
        const items: { order: RestaurantOrder; item: OrderItem }[] = [];
        get().orders.filter(o => ['active', 'kitchen'].includes(o.status)).forEach(order => {
          order.items.filter(i => ['ordered', 'preparing'].includes(i.status)).forEach(item => {
            items.push({ order, item });
          });
        });
        return items.sort((a, b) => new Date(a.item.orderedAt).getTime() - new Date(b.item.orderedAt).getTime());
      },
      
      getTodayReservations: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().reservations.filter(r => r.reservationDate === today);
      },
      
      getOrderByTable: (tableId) => get().orders.find(o => o.tableId === tableId && ['active', 'kitchen', 'ready', 'served', 'billing'].includes(o.status)),
    }),
    {
      name: 'novapoint-restaurant',
    }
  )
);
