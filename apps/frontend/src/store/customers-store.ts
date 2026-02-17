'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  notes?: string;
  creditLimit: number;
  currentBalance: number;
  totalPurchases: number;
  purchaseCount: number;
  lastPurchase?: Date;
  createdAt: Date;
  isActive: boolean;
  tags: string[];
}

export interface CustomerTransaction {
  id: string;
  customerId: string;
  type: 'purchase' | 'payment' | 'credit' | 'refund';
  amount: number;
  description: string;
  saleId?: string;
  createdAt: Date;
}

interface CustomersState {
  customers: Customer[];
  transactions: CustomerTransaction[];
  selectedCustomer: Customer | null;
  
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'totalPurchases' | 'purchaseCount' | 'currentBalance'>) => Customer;
  updateCustomer: (id: string, data: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  getCustomerById: (id: string) => Customer | undefined;
  searchCustomers: (query: string) => Customer[];
  
  addTransaction: (transaction: Omit<CustomerTransaction, 'id' | 'createdAt'>) => void;
  getCustomerTransactions: (customerId: string) => CustomerTransaction[];
  
  addPurchase: (customerId: string, amount: number, saleId: string) => void;
  addPayment: (customerId: string, amount: number) => void;
  addCredit: (customerId: string, amount: number, description: string) => void;
  
  selectCustomer: (customer: Customer | null) => void;
  getTopCustomers: (limit?: number) => Customer[];
  getCustomersWithBalance: () => Customer[];
}

// NO DEMO DATA - All data loaded from API or created by user

export const useCustomersStore = create<CustomersState>()(
  persist(
    (set, get) => ({
      customers: [],
      transactions: [],
      selectedCustomer: null,
      
      addCustomer: (customerData) => {
        const newCustomer: Customer = {
          ...customerData,
          id: `cust-${Date.now()}`,
          createdAt: new Date(),
          totalPurchases: 0,
          purchaseCount: 0,
          currentBalance: 0,
        };
        set((state) => ({
          customers: [...state.customers, newCustomer],
        }));
        return newCustomer;
      },
      
      updateCustomer: (id, data) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, ...data } : c
          ),
        })),
      
      deleteCustomer: (id) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, isActive: false } : c
          ),
        })),
      
      getCustomerById: (id) => get().customers.find((c) => c.id === id),
      
      searchCustomers: (query) => {
        const q = query.toLowerCase();
        return get().customers.filter(
          (c) =>
            c.isActive &&
            (c.name.toLowerCase().includes(q) ||
              c.email?.toLowerCase().includes(q) ||
              c.phone?.includes(q))
        );
      },
      
      addTransaction: (transactionData) => {
        const transaction: CustomerTransaction = {
          ...transactionData,
          id: `txn-${Date.now()}`,
          createdAt: new Date(),
        };
        set((state) => ({
          transactions: [...state.transactions, transaction],
        }));
      },
      
      getCustomerTransactions: (customerId) =>
        get().transactions.filter((t) => t.customerId === customerId),
      
      addPurchase: (customerId, amount, saleId) => {
        const { addTransaction, updateCustomer, getCustomerById } = get();
        const customer = getCustomerById(customerId);
        if (!customer) return;
        
        addTransaction({
          customerId,
          type: 'purchase',
          amount,
          description: `Compra #${saleId}`,
          saleId,
        });
        
        updateCustomer(customerId, {
          totalPurchases: customer.totalPurchases + amount,
          purchaseCount: customer.purchaseCount + 1,
          lastPurchase: new Date(),
        });
      },
      
      addPayment: (customerId, amount) => {
        const { addTransaction, updateCustomer, getCustomerById } = get();
        const customer = getCustomerById(customerId);
        if (!customer) return;
        
        addTransaction({
          customerId,
          type: 'payment',
          amount: -amount,
          description: 'Abono a cuenta',
        });
        
        updateCustomer(customerId, {
          currentBalance: Math.max(0, customer.currentBalance - amount),
        });
      },
      
      addCredit: (customerId, amount, description) => {
        const { addTransaction, updateCustomer, getCustomerById } = get();
        const customer = getCustomerById(customerId);
        if (!customer) return;
        
        if (customer.currentBalance + amount > customer.creditLimit) {
          throw new Error('Excede el límite de crédito');
        }
        
        addTransaction({
          customerId,
          type: 'credit',
          amount,
          description,
        });
        
        updateCustomer(customerId, {
          currentBalance: customer.currentBalance + amount,
        });
      },
      
      selectCustomer: (customer) => set({ selectedCustomer: customer }),
      
      getTopCustomers: (limit = 10) =>
        [...get().customers]
          .filter((c) => c.isActive)
          .sort((a, b) => b.totalPurchases - a.totalPurchases)
          .slice(0, limit),
      
      getCustomersWithBalance: () =>
        get().customers.filter((c) => c.isActive && c.currentBalance > 0),
    }),
    {
      name: 'novapoint-customers',
    }
  )
);
