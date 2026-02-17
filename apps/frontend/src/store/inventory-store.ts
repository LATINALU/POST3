import { create } from 'zustand';

export type BusinessType = 'grocery' | 'gaming' | 'clothing' | 'toys' | 'candy' | 'shoes';

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  categoryId: string;
  businessType: BusinessType;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  specificData?: Record<string, unknown>;
}

export interface Category {
  id: string;
  name: string;
  parentId?: string;
  businessType: BusinessType;
  color?: string;
  icon?: string;
}

interface InventoryState {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  setProducts: (products: Product[]) => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  getLowStockProducts: () => Product[];
  getProductsByCategory: (categoryId: string) => Product[];
}

// NO DEMO DATA - All data loaded from API or created by user

export const useInventoryStore = create<InventoryState>((set, get) => ({
  products: [],
  categories: [],
  isLoading: false,

  setProducts: (products) => set({ products }),

  addProduct: (product) => {
    const newProduct: Product = {
      ...product,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({ products: [...state.products, newProduct] }));
  },

  updateProduct: (id, productData) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id ? { ...p, ...productData, updatedAt: new Date() } : p
      ),
    }));
  },

  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }));
  },

  setCategories: (categories) => set({ categories }),

  addCategory: (category) => {
    const newCategory: Category = {
      ...category,
      id: Math.random().toString(36).substring(2, 9),
    };
    set((state) => ({ categories: [...state.categories, newCategory] }));
  },

  getLowStockProducts: () => {
    return get().products.filter((p) => p.stock <= p.minStock);
  },

  getProductsByCategory: (categoryId) => {
    return get().products.filter((p) => p.categoryId === categoryId);
  },
}));
