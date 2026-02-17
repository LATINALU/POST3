import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============================================
// TIPOS
// ============================================

export type BusinessTypeCode = 
  | 'restaurant'
  | 'grocery'
  | 'hardware'
  | 'clothing'
  | 'cleaning'
  | 'electronics'
  | 'stationery'
  | 'beauty'
  | 'bakery'
  | 'pharmacy'
  | 'general';

export type FeatureCategory = 'restaurant' | 'inventory' | 'specific' | 'general';

export interface BusinessType {
  id: string;
  code: BusinessTypeCode;
  name: string;
  description: string;
  icon: string;
  color: string;
  enabledFeatures: string[];
  requiredFeatures: string[];
  configTemplate: Record<string, unknown>;
  isActive: boolean;
}

export interface AvailableFeature {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  category: FeatureCategory;
  requiredPermissions: string[];
  isActive: boolean;
}

export interface DefaultCategory {
  id: string;
  businessTypeCode: BusinessTypeCode;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
}

export interface TenantBusinessConfig {
  businessTypeCode: BusinessTypeCode;
  enabledFeatures: string[];
  businessConfig: Record<string, unknown>;
}

// ============================================
// DATOS DE DEMO
// ============================================

export const businessTypes: BusinessType[] = [
  {
    id: '1',
    code: 'restaurant',
    name: 'Restaurante / Comida',
    description: 'Restaurantes, cafeterías, fondas, taquerías, cocinas económicas',
    icon: '🍽️',
    color: '#EF4444',
    enabledFeatures: ['tables', 'orders', 'kitchen', 'reservations', 'split_bills', 'modifiers', 'menu_categories', 'table_management'],
    requiredFeatures: ['tables', 'orders'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '2',
    code: 'grocery',
    name: 'Abarrotes / Tienda',
    description: 'Tiendas de abarrotes, minisuper, misceláneas',
    icon: '🛒',
    color: '#10B981',
    enabledFeatures: ['barcode', 'inventory', 'expiry_dates', 'lot_tracking', 'bulk_pricing', 'supplier_management'],
    requiredFeatures: ['barcode', 'inventory'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '3',
    code: 'hardware',
    name: 'Ferretería',
    description: 'Ferreterías, tlapalerías, materiales de construcción',
    icon: '🔧',
    color: '#F59E0B',
    enabledFeatures: ['pieces', 'measurements', 'special_cuts', 'inventory', 'material_types', 'unit_conversion'],
    requiredFeatures: ['inventory'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '4',
    code: 'clothing',
    name: 'Ropa y Calzado',
    description: 'Tiendas de ropa, zapaterías, boutiques',
    icon: '👕',
    color: '#8B5CF6',
    enabledFeatures: ['sizes', 'colors', 'seasons', 'inventory', 'size_charts', 'fashion_categories'],
    requiredFeatures: ['sizes', 'colors', 'inventory'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '5',
    code: 'cleaning',
    name: 'Productos de Limpieza',
    description: 'Tiendas de limpieza, químicos, detergentes a granel',
    icon: '🧹',
    color: '#06B6D4',
    enabledFeatures: ['bulk_sales', 'containers', 'inventory', 'chemical_types', 'safety_labels'],
    requiredFeatures: ['inventory'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '6',
    code: 'electronics',
    name: 'Electrónica / Celulares',
    description: 'Tiendas de electrónica, accesorios, reparaciones',
    icon: '📱',
    color: '#3B82F6',
    enabledFeatures: ['warranties', 'repairs', 'inventory', 'serial_tracking', 'device_models', 'accessories'],
    requiredFeatures: ['inventory'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '7',
    code: 'stationery',
    name: 'Papelería',
    description: 'Papelerías, copias, impresiones, útiles escolares',
    icon: '📚',
    color: '#EC4899',
    enabledFeatures: ['printing_services', 'copies', 'inventory', 'paper_sizes', 'printing_options'],
    requiredFeatures: ['inventory'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '8',
    code: 'beauty',
    name: 'Belleza / Estética',
    description: 'Estéticas, salones de belleza, cosméticos',
    icon: '💄',
    color: '#F43F5E',
    enabledFeatures: ['appointments', 'services', 'inventory', 'client_history', 'service_categories'],
    requiredFeatures: ['inventory', 'appointments'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '9',
    code: 'bakery',
    name: 'Panadería / Pastelería',
    description: 'Panaderías, pastelerías, reposterías',
    icon: '🥖',
    color: '#D97706',
    enabledFeatures: ['daily_production', 'special_orders', 'inventory', 'recipe_management', 'production_batches'],
    requiredFeatures: ['inventory'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '10',
    code: 'pharmacy',
    name: 'Farmacia (Sin receta)',
    description: 'Productos OTC, vitaminas, cuidado personal',
    icon: '💊',
    color: '#10B981',
    enabledFeatures: ['lot_control', 'expiry_dates', 'inventory', 'medical_categories', 'prescription_tracking'],
    requiredFeatures: ['inventory', 'lot_control'],
    configTemplate: {},
    isActive: true,
  },
  {
    id: '11',
    code: 'general',
    name: 'Negocio General',
    description: 'Cualquier tipo de negocio con venta de productos',
    icon: '🏪',
    color: '#6B7280',
    enabledFeatures: ['inventory', 'sales', 'basic_categories', 'customer_management'],
    requiredFeatures: ['inventory'],
    configTemplate: {},
    isActive: true,
  },
];

export const availableFeatures: AvailableFeature[] = [
  // Restaurant features
  { id: '1', code: 'tables', name: 'Gestión de Mesas', description: 'Control de mesas y estado', icon: '🍽️', category: 'restaurant', requiredPermissions: [], isActive: true },
  { id: '2', code: 'orders', name: 'Comandas', description: 'Sistema de órdenes', icon: '📝', category: 'restaurant', requiredPermissions: [], isActive: true },
  { id: '3', code: 'kitchen', name: 'Pantalla de Cocina', description: 'Visualización para cocina', icon: '👨‍🍳', category: 'restaurant', requiredPermissions: [], isActive: true },
  { id: '4', code: 'reservations', name: 'Reservaciones', description: 'Sistema de reservas', icon: '📅', category: 'restaurant', requiredPermissions: [], isActive: true },
  { id: '5', code: 'split_bills', name: 'Dividir Cuentas', description: 'División de cuentas', icon: '💰', category: 'restaurant', requiredPermissions: [], isActive: true },
  { id: '6', code: 'modifiers', name: 'Modificadores', description: 'Personalización de platillos', icon: '⚙️', category: 'restaurant', requiredPermissions: [], isActive: true },
  
  // Inventory features
  { id: '7', code: 'barcode', name: 'Código de Barras', description: 'Escaneo de códigos', icon: '📊', category: 'inventory', requiredPermissions: [], isActive: true },
  { id: '8', code: 'inventory', name: 'Inventario', description: 'Control de existencias', icon: '📦', category: 'inventory', requiredPermissions: [], isActive: true },
  { id: '9', code: 'expiry_dates', name: 'Fechas de Caducidad', description: 'Control de caducidad', icon: '📅', category: 'inventory', requiredPermissions: [], isActive: true },
  { id: '10', code: 'lot_tracking', name: 'Seguimiento de Lotes', description: 'Rastreo por lotes', icon: '🏷️', category: 'inventory', requiredPermissions: [], isActive: true },
  { id: '11', code: 'bulk_pricing', name: 'Precios al Mayoreo', description: 'Precios por volumen', icon: '📈', category: 'inventory', requiredPermissions: [], isActive: true },
  { id: '12', code: 'supplier_management', name: 'Proveedores', description: 'Gestión de proveedores', icon: '🚚', category: 'inventory', requiredPermissions: [], isActive: true },
  
  // Specific features
  { id: '13', code: 'pieces', name: 'Piezas y Medidas', description: 'Control por piezas', icon: '📏', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '14', code: 'measurements', name: 'Mediciones', description: 'Sistema de medidas', icon: '📐', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '15', code: 'special_cuts', name: 'Cortes Especiales', description: 'Cortes personalizados', icon: '✂️', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '16', code: 'sizes', name: 'Tallas', description: 'Sistema de tallas', icon: '📏', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '17', code: 'colors', name: 'Colores', description: 'Control de colores', icon: '🎨', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '18', code: 'seasons', name: 'Temporadas', description: 'Control por temporada', icon: '🌤️', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '19', code: 'bulk_sales', name: 'Venta a Granel', description: 'Venta por peso/volumen', icon: '⚖️', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '20', code: 'containers', name: 'Envases', description: 'Control de envases', icon: '🧴', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '21', code: 'warranties', name: 'Garantías', description: 'Gestión de garantías', icon: '🛡️', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '22', code: 'repairs', name: 'Reparaciones', description: 'Servicio de reparaciones', icon: '🔧', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '23', code: 'printing_services', name: 'Servicios de Impresión', description: 'Impresión y copiado', icon: '🖨️', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '24', code: 'copies', name: 'Copias', description: 'Servicio de copias', icon: '📄', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '25', code: 'appointments', name: 'Citas', description: 'Sistema de citas', icon: '📅', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '26', code: 'services', name: 'Servicios', description: 'Gestión de servicios', icon: '💼', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '27', code: 'daily_production', name: 'Producción Diaria', description: 'Control de producción', icon: '🏭', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '28', code: 'special_orders', name: 'Pedidos Especiales', description: 'Órdenes personalizadas', icon: '🎯', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '29', code: 'lot_control', name: 'Control de Lotes', description: 'Gestión de lotes', icon: '🏷️', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '30', code: 'menu_categories', name: 'Categorías de Menú', description: 'Organización del menú', icon: '📋', category: 'specific', requiredPermissions: [], isActive: true },
  { id: '31', code: 'table_management', name: 'Gestión de Mesas', description: 'Organización de mesas', icon: '🍽️', category: 'specific', requiredPermissions: [], isActive: true },
];

export const defaultCategories: DefaultCategory[] = [
  // Restaurant
  { id: '1', businessTypeCode: 'restaurant', name: 'Entradas', description: 'Platillos para comenzar', icon: '🥗', sortOrder: 1 },
  { id: '2', businessTypeCode: 'restaurant', name: 'Platos Fuertes', description: 'Platillos principales', icon: '🍖', sortOrder: 2 },
  { id: '3', businessTypeCode: 'restaurant', name: 'Postres', description: 'Dulces y postres', icon: '🍰', sortOrder: 3 },
  { id: '4', businessTypeCode: 'restaurant', name: 'Bebidas', description: 'Bebidas y refrescos', icon: '🥤', sortOrder: 4 },
  { id: '5', businessTypeCode: 'restaurant', name: 'Acompañamientos', description: 'Guarniciones y extras', icon: '🍟', sortOrder: 5 },
  { id: '6', businessTypeCode: 'restaurant', name: 'Especiales', description: 'Platillos especiales del día', icon: '⭐', sortOrder: 6 },
  
  // Grocery
  { id: '7', businessTypeCode: 'grocery', name: 'Lácteos', description: 'Leche, queso, yogurth', icon: '🥛', sortOrder: 1 },
  { id: '8', businessTypeCode: 'grocery', name: 'Carnes', description: 'Carnes y embutidos', icon: '🥩', sortOrder: 2 },
  { id: '9', businessTypeCode: 'grocery', name: 'Frutas y Verduras', description: 'Frutas y verduras frescas', icon: '🥦', sortOrder: 3 },
  { id: '10', businessTypeCode: 'grocery', name: 'Abarrotes', description: 'Productos enlatados y envasados', icon: '🥫', sortOrder: 4 },
  { id: '11', businessTypeCode: 'grocery', name: 'Limpieza', description: 'Productos de limpieza', icon: '🧼', sortOrder: 5 },
  { id: '12', businessTypeCode: 'grocery', name: 'Bebidas', description: 'Refrescos y jugos', icon: '🧃', sortOrder: 6 },
  
  // Hardware
  { id: '13', businessTypeCode: 'hardware', name: 'Herramientas', description: 'Herramientas manuales y eléctricas', icon: '🔨', sortOrder: 1 },
  { id: '14', businessTypeCode: 'hardware', name: 'Electricidad', description: 'Material eléctrico y cables', icon: '⚡', sortOrder: 2 },
  { id: '15', businessTypeCode: 'hardware', name: 'Fontanería', description: 'Tuberías y accesorios', icon: '🚰', sortOrder: 3 },
  { id: '16', businessTypeCode: 'hardware', name: 'Materiales de Construcción', description: 'Cemento, varilla, block', icon: '🧱', sortOrder: 4 },
  { id: '17', businessTypeCode: 'hardware', name: 'Pinturas', description: 'Pinturas y accesorios', icon: '🎨', sortOrder: 5 },
  { id: '18', businessTypeCode: 'hardware', name: 'Fijaciones', description: 'Tornillos, clavos, anclas', icon: '📌', sortOrder: 6 },
  
  // Clothing
  { id: '19', businessTypeCode: 'clothing', name: 'Camisas', description: 'Camisas y blusas', icon: '👔', sortOrder: 1 },
  { id: '20', businessTypeCode: 'clothing', name: 'Pantalones', description: 'Pantalones y jeans', icon: '👖', sortOrder: 2 },
  { id: '21', businessTypeCode: 'clothing', name: 'Vestidos', description: 'Vestidos y faldas', icon: '👗', sortOrder: 3 },
  { id: '22', businessTypeCode: 'clothing', name: 'Calzado', description: 'Zapatos y tenis', icon: '👟', sortOrder: 4 },
  { id: '23', businessTypeCode: 'clothing', name: 'Accesorios', description: 'Bolsas, cinturones, joyería', icon: '👜', sortOrder: 5 },
  { id: '24', businessTypeCode: 'clothing', name: 'Ropa Deportiva', description: 'Ropa para deporte', icon: '🏃', sortOrder: 6 },
  
  // General
  { id: '25', businessTypeCode: 'general', name: 'Productos', description: 'Productos generales', icon: '📦', sortOrder: 1 },
  { id: '26', businessTypeCode: 'general', name: 'Servicios', description: 'Servicios ofrecidos', icon: '🛠️', sortOrder: 2 },
  { id: '27', businessTypeCode: 'general', name: 'Varios', description: 'Productos varios', icon: '📋', sortOrder: 3 },
  { id: '28', businessTypeCode: 'general', name: 'Promociones', description: 'Productos en promoción', icon: '🏷️', sortOrder: 4 },
];

// ============================================
// MÓDULOS DEL SISTEMA
// ============================================

export interface SystemModule {
  id: string;
  name: string;
  description: string;
  icon: string;
  path: string;
  requiredFeature: string | null;
  color: string;
}

export const systemModules: SystemModule[] = [
  {
    id: 'pos',
    name: 'Punto de Venta',
    description: 'Venta directa al cliente',
    icon: '🛒',
    path: '/pos',
    requiredFeature: null,
    color: 'bg-green-500',
  },
  {
    id: 'inventory',
    name: 'Inventario',
    description: 'Control de existencias',
    icon: '📦',
    path: '/inventory',
    requiredFeature: 'inventory',
    color: 'bg-blue-500',
  },
  {
    id: 'restaurant',
    name: 'Modo Restaurante',
    description: 'Gestión de mesas y órdenes',
    icon: '🍽️',
    path: '/restaurant',
    requiredFeature: 'tables',
    color: 'bg-red-500',
  },
  {
    id: 'services',
    name: 'Servicios',
    description: 'Gestión de servicios',
    icon: '💼',
    path: '/services',
    requiredFeature: 'services',
    color: 'bg-purple-500',
  },
  {
    id: 'appointments',
    name: 'Citas',
    description: 'Agenda de citas',
    icon: '📅',
    path: '/appointments',
    requiredFeature: 'appointments',
    color: 'bg-pink-500',
  },
  {
    id: 'repairs',
    name: 'Reparaciones',
    description: 'Órdenes de servicio',
    icon: '🔧',
    path: '/repairs',
    requiredFeature: 'repairs',
    color: 'bg-yellow-500',
  },
  {
    id: 'reports',
    name: 'Reportes',
    description: 'Estadísticas y análisis',
    icon: '📊',
    path: '/reports',
    requiredFeature: null,
    color: 'bg-indigo-500',
  },
  {
    id: 'customers',
    name: 'Clientes',
    description: 'Gestión de clientes',
    icon: '👥',
    path: '/customers',
    requiredFeature: null,
    color: 'bg-teal-500',
  },
];

// ============================================
// STORE STATE
// ============================================

interface BusinessTypesStoreState {
  // Data
  businessTypes: BusinessType[];
  availableFeatures: AvailableFeature[];
  defaultCategories: DefaultCategory[];
  systemModules: SystemModule[];
  
  // Current tenant config
  currentTenantConfig: TenantBusinessConfig | null;
  
  // Loading states
  loading: boolean;
  
  // Actions
  setCurrentTenantConfig: (config: TenantBusinessConfig) => void;
  getBusinessType: (code: BusinessTypeCode) => BusinessType | undefined;
  getDefaultCategories: (businessTypeCode: BusinessTypeCode) => DefaultCategory[];
  getFeaturesByCategory: (category: FeatureCategory) => AvailableFeature[];
  getAvailableModules: () => SystemModule[];
  hasFeature: (featureCode: string) => boolean;
  updateTenantFeatures: (features: string[]) => void;
  setBusinessType: (code: BusinessTypeCode) => void;
  
  // CRUD Actions for Business Types
  addBusinessType: (businessType: Omit<BusinessType, 'id'>) => void;
  updateBusinessType: (id: string, updates: Partial<BusinessType>) => void;
  deleteBusinessType: (id: string) => void;
  toggleBusinessTypeActive: (id: string) => void;
  
  // Reset to defaults
  resetToDefaults: () => void;
  clearAllData: () => void;
}

export const useBusinessTypesStore = create<BusinessTypesStoreState>()(
  persist(
    (set, get) => ({
      // Initial data
      businessTypes,
      availableFeatures,
      defaultCategories,
      systemModules,
      
      currentTenantConfig: {
        businessTypeCode: 'general',
        enabledFeatures: ['inventory', 'sales', 'basic_categories', 'customer_management'],
        businessConfig: {},
      },
      
      loading: false,
      
      // Actions
      setCurrentTenantConfig: (config) => {
        set({ currentTenantConfig: config });
      },
      
      getBusinessType: (code) => {
        return get().businessTypes.find(bt => bt.code === code);
      },
      
      getDefaultCategories: (businessTypeCode) => {
        return get().defaultCategories
          .filter(c => c.businessTypeCode === businessTypeCode)
          .sort((a, b) => a.sortOrder - b.sortOrder);
      },
      
      getFeaturesByCategory: (category) => {
        return get().availableFeatures.filter(f => f.category === category && f.isActive);
      },
      
      getAvailableModules: () => {
        const { currentTenantConfig, systemModules } = get();
        if (!currentTenantConfig) return systemModules.filter(m => m.requiredFeature === null);
        
        return systemModules.filter(module => 
          module.requiredFeature === null || 
          currentTenantConfig.enabledFeatures.includes(module.requiredFeature)
        );
      },
      
      hasFeature: (featureCode) => {
        const { currentTenantConfig } = get();
        if (!currentTenantConfig) return false;
        return currentTenantConfig.enabledFeatures.includes(featureCode);
      },
      
      updateTenantFeatures: (features) => {
        set((state) => ({
          currentTenantConfig: state.currentTenantConfig
            ? { ...state.currentTenantConfig, enabledFeatures: features }
            : null,
        }));
      },
      
      setBusinessType: (code) => {
        const businessType = get().getBusinessType(code);
        if (!businessType) return;
        
        set((state) => ({
          currentTenantConfig: {
            businessTypeCode: code,
            enabledFeatures: businessType.enabledFeatures,
            businessConfig: businessType.configTemplate,
          },
        }));
      },
      
      // CRUD Actions
      addBusinessType: (newBusinessType) => {
        const id = Date.now().toString();
        set((state) => ({
          businessTypes: [
            ...state.businessTypes,
            { ...newBusinessType, id },
          ],
        }));
      },
      
      updateBusinessType: (id, updates) => {
        set((state) => ({
          businessTypes: state.businessTypes.map((bt) =>
            bt.id === id ? { ...bt, ...updates } : bt
          ),
        }));
      },
      
      deleteBusinessType: (id) => {
        set((state) => ({
          businessTypes: state.businessTypes.filter((bt) => bt.id !== id),
        }));
      },
      
      toggleBusinessTypeActive: (id) => {
        set((state) => ({
          businessTypes: state.businessTypes.map((bt) =>
            bt.id === id ? { ...bt, isActive: !bt.isActive } : bt
          ),
        }));
      },
      
      resetToDefaults: () => {
        set({
          businessTypes,
          availableFeatures,
          defaultCategories,
          systemModules,
          currentTenantConfig: {
            businessTypeCode: 'general',
            enabledFeatures: ['inventory', 'sales', 'basic_categories', 'customer_management'],
            businessConfig: {},
          },
        });
      },
      
      clearAllData: () => {
        set({
          businessTypes: [],
          currentTenantConfig: null,
        });
      },
    }),
    {
      name: 'novapoint-business-types',
    }
  )
);
