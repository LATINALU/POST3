'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ==========================================
// TYPES
// ==========================================

export type BusinessType = 'restaurant' | 'grocery' | 'hardware' | 'clothing' | 'cleaning' | 'electronics' | 'stationery' | 'beauty' | 'bakery' | 'pharmacy_otc' | 'general';
export type ProductStatus = 'active' | 'inactive' | 'discontinued';
export type MovementType = 'purchase' | 'sale' | 'return' | 'adjustment' | 'transfer' | 'loss' | 'initial';
export type StockAlertType = 'low_stock' | 'out_of_stock' | 'expiring' | 'expired' | 'overstock';

export interface Category {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  icon?: string;
  color?: string;
  sortOrder: number;
  productCount: number;
}

export interface Brand {
  id: string;
  name: string;
  logoUrl?: string;
  isActive: boolean;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactName?: string;
  phone?: string;
  email?: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  leadTimeDays?: number;
  isActive: boolean;
}

export interface InventoryLocation {
  id: string;
  name: string;
  code: string;
  type: 'warehouse' | 'shelf' | 'display' | 'storage';
  parentLocationId?: string;
  address?: string;
  isActive: boolean;
  capacity?: number;
  currentOccupancy: number;
}

export interface ProductStock {
  locationId: string;
  locationName: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  minStock: number;
  maxStock?: number;
  reorderPoint?: number;
  costPrice: number;
  sellingPrice: number;
  batchNumber?: string;
  expiryDate?: Date;
  serialNumber?: string;
}

export interface ProductPrice {
  costPrice: number;
  basePrice: number;
  retailPrice: number;
  wholesalePrice?: number;
  onlinePrice?: number;
  markupPercentage?: number;
  marginPercentage?: number;
  taxPercentage: number;
  discountType?: 'percentage' | 'fixed';
  discountValue?: number;
  discountStartDate?: Date;
  discountEndDate?: Date;
}

// Business-specific attributes
export interface GroceryAttributes {
  expiryDate?: Date;
  batchNumber?: string;
  supplierLot?: string;
  allergens?: string[];
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };
  storageTemperature?: 'ambient' | 'refrigerated' | 'frozen';
  shelfLifeDays?: number;
}

export interface GamingAttributes {
  platform?: 'PS5' | 'PS4' | 'Xbox Series X' | 'Xbox One' | 'Nintendo Switch' | 'PC' | 'Other';
  region?: string;
  edition?: string;
  condition?: 'new' | 'used' | 'refurbished';
  esrbRating?: 'E' | 'E10+' | 'T' | 'M' | 'AO';
  digitalCode?: string;
  serialNumber?: string;
}

export interface ClothingAttributes {
  size?: string;
  sizeSystem?: 'US' | 'EU' | 'MX' | 'UK';
  gender?: 'men' | 'women' | 'unisex' | 'kids';
  color?: string;
  colorCode?: string;
  material?: string;
  season?: 'spring' | 'summer' | 'fall' | 'winter' | 'all';
  clothingType?: string;
  washingInstructions?: string;
}

export interface HardwareAttributes {
  material?: string;
  dimensions?: { length: number; width: number; height: number; unit: string };
  weight?: number;
  weightUnit?: string;
  specifications?: Record<string, string>;
  warrantyMonths?: number;
}

export interface CleaningAttributes {
  volume?: number;
  volumeUnit?: 'ml' | 'L' | 'oz' | 'gal';
  concentration?: string;
  fragrance?: string;
  isConcentrated?: boolean;
  dilutionRatio?: string;
  safetyWarnings?: string[];
}

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  internalCode?: string;
  name: string;
  description?: string;
  categoryId?: string;
  categoryName?: string;
  subcategoryId?: string;
  brandId?: string;
  brandName?: string;
  businessType: BusinessType;
  productType: 'physical' | 'digital' | 'service';
  mainImageUrl?: string;
  galleryUrls?: string[];
  status: ProductStatus;
  isTaxable: boolean;
  isReturnable: boolean;
  requiresSerial: boolean;
  requiresLot: boolean;
  // Pricing
  price: ProductPrice;
  // Stock summary
  totalStock: number;
  availableStock: number;
  reservedStock: number;
  stockByLocation: ProductStock[];
  // Business-specific attributes
  attributes: GroceryAttributes | GamingAttributes | ClothingAttributes | HardwareAttributes | CleaningAttributes | Record<string, any>;
  // Variants (for clothing)
  variants?: ProductVariant[];
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  lastStockUpdate?: Date;
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: string;
  color: string;
  colorCode?: string;
  skuSuffix: string;
  stock: number;
  additionalPrice: number;
}

export interface InventoryMovement {
  id: string;
  movementType: MovementType;
  referenceId?: string;
  referenceNumber?: string;
  productId: string;
  productName: string;
  productSku: string;
  fromLocationId?: string;
  fromLocationName?: string;
  toLocationId?: string;
  toLocationName?: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  batchNumber?: string;
  serialNumber?: string;
  reason?: string;
  notes?: string;
  userId: string;
  userName: string;
  movementDate: Date;
}

export interface StockAlert {
  id: string;
  type: StockAlertType;
  productId: string;
  productName: string;
  productSku: string;
  locationId?: string;
  locationName?: string;
  currentStock: number;
  threshold: number;
  expiryDate?: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  createdAt: Date;
}

export interface InventoryStats {
  totalProducts: number;
  activeProducts: number;
  totalValue: number;
  totalCost: number;
  lowStockCount: number;
  outOfStockCount: number;
  expiringCount: number;
  monthlyMovements: number;
  topSellingProducts: { productId: string; name: string; quantity: number }[];
  stockByCategory: { categoryId: string; name: string; value: number }[];
}

// ==========================================
// NO DEMO DATA - All data loaded from API or created by user
// ==========================================

// ==========================================
// STORE
// ==========================================

interface AdvancedInventoryState {
  // Data
  products: Product[];
  categories: Category[];
  locations: InventoryLocation[];
  suppliers: Supplier[];
  movements: InventoryMovement[];
  alerts: StockAlert[];
  
  // Stats
  stats: InventoryStats;
  
  // Filters
  searchTerm: string;
  categoryFilter: string | null;
  statusFilter: ProductStatus | null;
  locationFilter: string | null;
  
  // Actions - Products
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProductById: (id: string) => Product | undefined;
  getProductByBarcode: (barcode: string) => Product | undefined;
  getProductBySku: (sku: string) => Product | undefined;
  
  // Actions - Stock
  adjustStock: (productId: string, locationId: string, quantity: number, reason: string, userId: string, userName: string) => void;
  transferStock: (productId: string, fromLocationId: string, toLocationId: string, quantity: number, userId: string, userName: string) => void;
  addStockMovement: (movement: Omit<InventoryMovement, 'id'>) => void;
  
  // Actions - Categories
  addCategory: (category: Omit<Category, 'id' | 'productCount'>) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  
  // Actions - Locations
  addLocation: (location: Omit<InventoryLocation, 'id' | 'currentOccupancy'>) => void;
  
  // Actions - Suppliers
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  
  // Actions - Alerts
  markAlertAsRead: (alertId: string) => void;
  dismissAlert: (alertId: string) => void;
  
  // Actions - Filters
  setSearchTerm: (term: string) => void;
  setCategoryFilter: (categoryId: string | null) => void;
  setStatusFilter: (status: ProductStatus | null) => void;
  setLocationFilter: (locationId: string | null) => void;
  
  // Computed
  getFilteredProducts: () => Product[];
  getLowStockProducts: () => Product[];
  getExpiringProducts: (days: number) => Product[];
  calculateStats: () => InventoryStats;
}

export const useAdvancedInventoryStore = create<AdvancedInventoryState>()(
  persist(
    (set, get) => ({
      // Initial Data - EMPTY (no demo data)
      products: [],
      categories: [],
      locations: [],
      suppliers: [],
      movements: [],
      alerts: [],
      stats: {
        totalProducts: 0,
        activeProducts: 0,
        totalValue: 0,
        totalCost: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        expiringCount: 0,
        monthlyMovements: 0,
        topSellingProducts: [],
        stockByCategory: [],
      },
      
      // Filters
      searchTerm: '',
      categoryFilter: null,
      statusFilter: null,
      locationFilter: null,

      // Product Actions
      addProduct: (productData) => {
        const newProduct: Product = {
          ...productData,
          id: `prod-${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          products: [...state.products, newProduct],
        }));
        return newProduct;
      },

      updateProduct: (id, data) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...data, updatedAt: new Date() } : p
          ),
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),

      getProductById: (id) => get().products.find((p) => p.id === id),
      
      getProductByBarcode: (barcode) => get().products.find((p) => p.barcode === barcode),
      
      getProductBySku: (sku) => get().products.find((p) => p.sku === sku),

      // Stock Actions
      adjustStock: (productId, locationId, quantity, reason, userId, userName) => {
        const product = get().getProductById(productId);
        if (!product) return;

        // Create movement
        const movement: InventoryMovement = {
          id: `mov-${Date.now()}`,
          movementType: 'adjustment',
          productId,
          productName: product.name,
          productSku: product.sku,
          toLocationId: quantity > 0 ? locationId : undefined,
          toLocationName: quantity > 0 ? get().locations.find(l => l.id === locationId)?.name : undefined,
          fromLocationId: quantity < 0 ? locationId : undefined,
          fromLocationName: quantity < 0 ? get().locations.find(l => l.id === locationId)?.name : undefined,
          quantity,
          unitPrice: product.price.costPrice,
          totalAmount: Math.abs(quantity) * product.price.costPrice,
          reason,
          userId,
          userName,
          movementDate: new Date(),
        };

        set((state) => ({
          movements: [movement, ...state.movements],
          products: state.products.map((p) => {
            if (p.id !== productId) return p;
            const newStockByLocation = p.stockByLocation.map((s) => {
              if (s.locationId !== locationId) return s;
              return {
                ...s,
                quantity: s.quantity + quantity,
                availableQuantity: s.availableQuantity + quantity,
              };
            });
            return {
              ...p,
              totalStock: p.totalStock + quantity,
              availableStock: p.availableStock + quantity,
              stockByLocation: newStockByLocation,
              lastStockUpdate: new Date(),
            };
          }),
        }));
      },

      transferStock: (productId, fromLocationId, toLocationId, quantity, userId, userName) => {
        const product = get().getProductById(productId);
        if (!product) return;

        const fromLocation = get().locations.find(l => l.id === fromLocationId);
        const toLocation = get().locations.find(l => l.id === toLocationId);

        const movement: InventoryMovement = {
          id: `mov-${Date.now()}`,
          movementType: 'transfer',
          productId,
          productName: product.name,
          productSku: product.sku,
          fromLocationId,
          fromLocationName: fromLocation?.name,
          toLocationId,
          toLocationName: toLocation?.name,
          quantity,
          unitPrice: product.price.costPrice,
          totalAmount: quantity * product.price.costPrice,
          reason: `Transferencia de ${fromLocation?.name} a ${toLocation?.name}`,
          userId,
          userName,
          movementDate: new Date(),
        };

        set((state) => ({
          movements: [movement, ...state.movements],
          products: state.products.map((p) => {
            if (p.id !== productId) return p;
            const newStockByLocation = p.stockByLocation.map((s) => {
              if (s.locationId === fromLocationId) {
                return { ...s, quantity: s.quantity - quantity, availableQuantity: s.availableQuantity - quantity };
              }
              if (s.locationId === toLocationId) {
                return { ...s, quantity: s.quantity + quantity, availableQuantity: s.availableQuantity + quantity };
              }
              return s;
            });
            return { ...p, stockByLocation: newStockByLocation, lastStockUpdate: new Date() };
          }),
        }));
      },

      addStockMovement: (movement) =>
        set((state) => ({
          movements: [{ ...movement, id: `mov-${Date.now()}` }, ...state.movements],
        })),

      // Category Actions
      addCategory: (categoryData) =>
        set((state) => ({
          categories: [...state.categories, { ...categoryData, id: `cat-${Date.now()}`, productCount: 0 }],
        })),

      updateCategory: (id, data) =>
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),

      // Location Actions
      addLocation: (locationData) =>
        set((state) => ({
          locations: [...state.locations, { ...locationData, id: `loc-${Date.now()}`, currentOccupancy: 0 }],
        })),

      // Supplier Actions
      addSupplier: (supplierData) =>
        set((state) => ({
          suppliers: [...state.suppliers, { ...supplierData, id: `sup-${Date.now()}` }],
        })),

      // Alert Actions
      markAlertAsRead: (alertId) =>
        set((state) => ({
          alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, isRead: true } : a)),
        })),

      dismissAlert: (alertId) =>
        set((state) => ({
          alerts: state.alerts.filter((a) => a.id !== alertId),
        })),

      // Filter Actions
      setSearchTerm: (term) => set({ searchTerm: term }),
      setCategoryFilter: (categoryId) => set({ categoryFilter: categoryId }),
      setStatusFilter: (status) => set({ statusFilter: status }),
      setLocationFilter: (locationId) => set({ locationFilter: locationId }),

      // Computed
      getFilteredProducts: () => {
        const { products, searchTerm, categoryFilter, statusFilter } = get();
        return products.filter((p) => {
          const matchesSearch = !searchTerm || 
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.barcode?.includes(searchTerm);
          const matchesCategory = !categoryFilter || p.categoryId === categoryFilter;
          const matchesStatus = !statusFilter || p.status === statusFilter;
          return matchesSearch && matchesCategory && matchesStatus;
        });
      },

      getLowStockProducts: () => {
        return get().products.filter((p) =>
          p.stockByLocation.some((s) => s.quantity <= s.minStock && s.quantity > 0)
        );
      },

      getExpiringProducts: (days) => {
        const threshold = new Date();
        threshold.setDate(threshold.getDate() + days);
        return get().products.filter((p) => {
          const attrs = p.attributes as GroceryAttributes;
          return attrs.expiryDate && new Date(attrs.expiryDate) <= threshold;
        });
      },

      calculateStats: () => {
        const { products, movements } = get();
        const activeProducts = products.filter((p) => p.status === 'active');
        
        return {
          totalProducts: products.length,
          activeProducts: activeProducts.length,
          totalValue: products.reduce((sum, p) => sum + (p.totalStock * p.price.retailPrice), 0),
          totalCost: products.reduce((sum, p) => sum + (p.totalStock * p.price.costPrice), 0),
          lowStockCount: products.filter((p) => p.stockByLocation.some((s) => s.quantity <= s.minStock && s.quantity > 0)).length,
          outOfStockCount: products.filter((p) => p.totalStock === 0).length,
          expiringCount: get().getExpiringProducts(7).length,
          monthlyMovements: movements.filter((m) => {
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            return new Date(m.movementDate) >= monthAgo;
          }).length,
          topSellingProducts: [],
          stockByCategory: [],
        };
      },
    }),
    {
      name: 'novapoint-advanced-inventory',
    }
  )
);
