/**
 * SEEDING FRAMEWORK - NovaPoint POS
 * 
 * Sistema controlado de inicialización de datos por tipo de negocio.
 * SOLO se ejecuta al crear un nuevo tenant, NUNCA en runtime.
 * 
 * Uso:
 * - Backend: await seedTenantData(tenantId, businessType)
 * - Frontend: Solo para desarrollo local con flag ENABLE_LOCAL_SEED=true
 */

import { BusinessType } from '@/store/multi-auth-store';

// ==========================================
// TIPOS
// ==========================================

export interface SeedCategory {
  name: string;
  description?: string;
  icon: string;
  color: string;
  sortOrder: number;
}

export interface SeedProduct {
  name: string;
  description?: string;
  price: number;
  cost: number;
  categoryIndex: number; // Referencia al índice de categoría
  sku?: string;
}

export interface SeedTable {
  tableNumber: string;
  capacity: number;
  area: string;
  shape: 'rectangular' | 'circular' | 'square';
}

export interface SeedArea {
  name: string;
  description?: string;
  capacity: number;
  color: string;
  icon: string;
}

export interface BusinessTypeSeeder {
  businessType: BusinessType;
  categories: SeedCategory[];
  sampleProducts?: SeedProduct[];
  areas?: SeedArea[];
  tables?: (areaCount: number) => SeedTable[];
  features: string[];
}

// ==========================================
// SEEDERS POR TIPO DE NEGOCIO
// ==========================================

export const restaurantSeeder: BusinessTypeSeeder = {
  businessType: 'restaurant',
  categories: [
    { name: 'Entradas', description: 'Platillos para comenzar', icon: '🥗', color: '#22C55E', sortOrder: 1 },
    { name: 'Sopas', description: 'Caldos y cremas', icon: '🍜', color: '#F97316', sortOrder: 2 },
    { name: 'Platos Fuertes', description: 'Platillos principales', icon: '🍖', color: '#EF4444', sortOrder: 3 },
    { name: 'Bebidas', description: 'Refrescos y jugos', icon: '🥤', color: '#3B82F6', sortOrder: 4 },
    { name: 'Postres', description: 'Dulces y helados', icon: '🍰', color: '#F59E0B', sortOrder: 5 },
  ],
  areas: [
    { name: 'Sala Principal', description: 'Área principal', capacity: 40, color: '#3B82F6', icon: '🏠' },
    { name: 'Terraza', description: 'Área exterior', capacity: 20, color: '#22C55E', icon: '🌳' },
  ],
  tables: (areaCount) => {
    // Genera mesas según configuración del usuario
    return [];
  },
  features: ['tables', 'orders', 'kitchen', 'reservations', 'split_bills'],
};

export const grocerySeeder: BusinessTypeSeeder = {
  businessType: 'grocery',
  categories: [
    { name: 'Bebidas', description: 'Refrescos, jugos, agua', icon: '🥤', color: '#3B82F6', sortOrder: 1 },
    { name: 'Snacks', description: 'Frituras y botanas', icon: '🍿', color: '#F59E0B', sortOrder: 2 },
    { name: 'Lácteos', description: 'Leche, queso, yogurt', icon: '🥛', color: '#10B981', sortOrder: 3 },
    { name: 'Limpieza', description: 'Productos de limpieza', icon: '🧹', color: '#8B5CF6', sortOrder: 4 },
    { name: 'Abarrotes', description: 'Productos básicos', icon: '🛒', color: '#EF4444', sortOrder: 5 },
  ],
  features: ['barcode', 'inventory', 'expiry_dates', 'bulk_pricing'],
};

export const hardwareSeeder: BusinessTypeSeeder = {
  businessType: 'hardware',
  categories: [
    { name: 'Herramientas', description: 'Manuales y eléctricas', icon: '🔨', color: '#F59E0B', sortOrder: 1 },
    { name: 'Electricidad', description: 'Material eléctrico', icon: '⚡', color: '#EAB308', sortOrder: 2 },
    { name: 'Fontanería', description: 'Tuberías y conexiones', icon: '🚰', color: '#3B82F6', sortOrder: 3 },
    { name: 'Pinturas', description: 'Pinturas y accesorios', icon: '🎨', color: '#EC4899', sortOrder: 4 },
    { name: 'Fijaciones', description: 'Tornillos, clavos', icon: '📌', color: '#6B7280', sortOrder: 5 },
  ],
  features: ['inventory', 'pieces', 'measurements', 'special_cuts'],
};

export const clothingSeeder: BusinessTypeSeeder = {
  businessType: 'clothing',
  categories: [
    { name: 'Camisas', description: 'Camisas y blusas', icon: '👔', color: '#3B82F6', sortOrder: 1 },
    { name: 'Pantalones', description: 'Pantalones y jeans', icon: '👖', color: '#1E40AF', sortOrder: 2 },
    { name: 'Vestidos', description: 'Vestidos y faldas', icon: '👗', color: '#EC4899', sortOrder: 3 },
    { name: 'Calzado', description: 'Zapatos y tenis', icon: '👟', color: '#6B7280', sortOrder: 4 },
    { name: 'Accesorios', description: 'Bolsas, cinturones', icon: '👜', color: '#F59E0B', sortOrder: 5 },
  ],
  features: ['sizes', 'colors', 'seasons', 'inventory'],
};

export const cleaningSeeder: BusinessTypeSeeder = {
  businessType: 'cleaning',
  categories: [
    { name: 'Detergentes', description: 'Jabones y detergentes', icon: '🧴', color: '#3B82F6', sortOrder: 1 },
    { name: 'Desinfectantes', description: 'Cloro y desinfectantes', icon: '🧪', color: '#10B981', sortOrder: 2 },
    { name: 'Limpiadores', description: 'Multiusos y especiales', icon: '✨', color: '#8B5CF6', sortOrder: 3 },
    { name: 'Accesorios', description: 'Escobas, trapeadores', icon: '🧹', color: '#F59E0B', sortOrder: 4 },
  ],
  features: ['inventory', 'bulk_sales', 'containers'],
};

export const generalSeeder: BusinessTypeSeeder = {
  businessType: 'general',
  categories: [
    { name: 'Productos', description: 'Productos generales', icon: '📦', color: '#6B7280', sortOrder: 1 },
    { name: 'Servicios', description: 'Servicios ofrecidos', icon: '🛠️', color: '#3B82F6', sortOrder: 2 },
  ],
  features: ['inventory', 'sales'],
};

// ==========================================
// REGISTRO DE SEEDERS
// ==========================================

export const seeders: Record<BusinessType, BusinessTypeSeeder> = {
  restaurant: restaurantSeeder,
  grocery: grocerySeeder,
  hardware: hardwareSeeder,
  clothing: clothingSeeder,
  cleaning: cleaningSeeder,
  electronics: generalSeeder, // TODO: Crear seeder específico
  stationery: generalSeeder,  // TODO: Crear seeder específico
  beauty: generalSeeder,      // TODO: Crear seeder específico
  bakery: restaurantSeeder,   // Similar a restaurant
  pharmacy_otc: grocerySeeder, // Similar a grocery
  general: generalSeeder,
};

// ==========================================
// FUNCIONES DE SEEDING
// ==========================================

/**
 * Obtiene el seeder para un tipo de negocio
 */
export function getSeeder(businessType: BusinessType): BusinessTypeSeeder {
  return seeders[businessType] || generalSeeder;
}

/**
 * Obtiene las categorías iniciales para un tipo de negocio
 */
export function getInitialCategories(businessType: BusinessType): SeedCategory[] {
  const seeder = getSeeder(businessType);
  return seeder.categories;
}

/**
 * Obtiene las features habilitadas por defecto para un tipo de negocio
 */
export function getDefaultFeatures(businessType: BusinessType): string[] {
  const seeder = getSeeder(businessType);
  return seeder.features;
}

/**
 * Obtiene las áreas iniciales (solo para restaurantes)
 */
export function getInitialAreas(businessType: BusinessType): SeedArea[] {
  const seeder = getSeeder(businessType);
  return seeder.areas || [];
}

/**
 * Verifica si el seeding está habilitado (solo desarrollo)
 */
export function isSeedingEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return process.env.NODE_ENV === 'development' && 
         process.env.NEXT_PUBLIC_ENABLE_LOCAL_SEED === 'true';
}
