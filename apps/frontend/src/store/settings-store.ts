'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type BusinessType = 
  | 'restaurant'
  | 'grocery'
  | 'hardware'
  | 'clothing'
  | 'cleaning'
  | 'electronics'
  | 'stationery'
  | 'beauty'
  | 'bakery'
  | 'pharmacy_otc'
  | 'general';

export interface BusinessTypeConfig {
  id: BusinessType;
  name: string;
  icon: string;
  description: string;
  features: string[];
  color: string;
}

export const BUSINESS_TYPES: BusinessTypeConfig[] = [
  {
    id: 'restaurant',
    name: 'Restaurante / Comida',
    icon: '🍽️',
    description: 'Restaurantes, cafeterías, fondas, taquerías, cocinas económicas',
    features: ['Mesas', 'Comandas', 'Cocina en tiempo real', 'Propinas', 'División de cuentas'],
    color: '#EF4444',
  },
  {
    id: 'grocery',
    name: 'Abarrotes / Tienda',
    icon: '🛒',
    description: 'Tiendas de abarrotes, minisuper, misceláneas',
    features: ['Inventario', 'Código de barras', 'Control de caducidad', 'Crédito a clientes'],
    color: '#22C55E',
  },
  {
    id: 'hardware',
    name: 'Ferretería',
    icon: '🔧',
    description: 'Ferreterías, tlapalerías, materiales de construcción',
    features: ['Piezas y medidas', 'Cortes especiales', 'Cotizaciones', 'Inventario por unidad'],
    color: '#F59E0B',
  },
  {
    id: 'clothing',
    name: 'Ropa y Calzado',
    icon: '👕',
    description: 'Tiendas de ropa, zapaterías, boutiques',
    features: ['Tallas y colores', 'Temporadas', 'Apartados', 'Devoluciones'],
    color: '#8B5CF6',
  },
  {
    id: 'cleaning',
    name: 'Productos de Limpieza',
    icon: '🧹',
    description: 'Tiendas de limpieza, químicos, detergentes a granel',
    features: ['Venta a granel', 'Envases', 'Control de químicos', 'Refills'],
    color: '#06B6D4',
  },
  {
    id: 'electronics',
    name: 'Electrónica / Celulares',
    icon: '📱',
    description: 'Tiendas de electrónica, accesorios, reparaciones',
    features: ['Garantías', 'Reparaciones', 'IMEI tracking', 'Accesorios'],
    color: '#3B82F6',
  },
  {
    id: 'stationery',
    name: 'Papelería',
    icon: '📚',
    description: 'Papelerías, copias, impresiones, útiles escolares',
    features: ['Servicios de impresión', 'Copias', 'Listas escolares', 'Temporada escolar'],
    color: '#EC4899',
  },
  {
    id: 'beauty',
    name: 'Belleza / Estética',
    icon: '💄',
    description: 'Estéticas, salones de belleza, cosméticos',
    features: ['Citas', 'Servicios', 'Productos', 'Clientes frecuentes'],
    color: '#F472B6',
  },
  {
    id: 'bakery',
    name: 'Panadería / Pastelería',
    icon: '🥖',
    description: 'Panaderías, pastelerías, reposterías',
    features: ['Producción diaria', 'Pedidos especiales', 'Merma', 'Horneado'],
    color: '#D97706',
  },
  {
    id: 'pharmacy_otc',
    name: 'Farmacia (Sin receta)',
    icon: '💊',
    description: 'Productos OTC, vitaminas, cuidado personal',
    features: ['Control de lotes', 'Caducidades', 'Promociones', 'Genéricos'],
    color: '#10B981',
  },
  {
    id: 'general',
    name: 'Negocio General',
    icon: '🏪',
    description: 'Cualquier tipo de negocio con venta de productos',
    features: ['Inventario básico', 'Ventas', 'Clientes', 'Reportes'],
    color: '#6B7280',
  },
];

export interface BusinessSettings {
  businessName: string;
  businessType: BusinessType;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  logo?: string;
  currency: string;
  taxRate: number;
  receiptHeader: string;
  receiptFooter: string;
  enableTips: boolean;
  enableCustomers: boolean;
  enableCredit: boolean;
  enableInventoryAlerts: boolean;
  lowStockThreshold: number;
  restaurantMode: boolean;
  tableCount: number;
}

interface SettingsState {
  settings: BusinessSettings;
  isConfigured: boolean;
  updateSettings: (settings: Partial<BusinessSettings>) => void;
  setBusinessType: (type: BusinessType) => void;
  resetSettings: () => void;
  completeSetup: () => void;
}

const defaultSettings: BusinessSettings = {
  businessName: 'Mi Negocio',
  businessType: 'general',
  address: '',
  phone: '',
  email: '',
  taxId: '',
  currency: 'MXN',
  taxRate: 16,
  receiptHeader: '¡Gracias por su compra!',
  receiptFooter: 'Vuelva pronto',
  enableTips: false,
  enableCustomers: true,
  enableCredit: false,
  enableInventoryAlerts: true,
  lowStockThreshold: 10,
  restaurantMode: false,
  tableCount: 10,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      isConfigured: false,
      
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
      
      setBusinessType: (type) =>
        set((state) => ({
          settings: {
            ...state.settings,
            businessType: type,
            restaurantMode: type === 'restaurant',
            enableTips: type === 'restaurant',
          },
        })),
      
      resetSettings: () =>
        set({ settings: defaultSettings, isConfigured: false }),
      
      completeSetup: () =>
        set({ isConfigured: true }),
    }),
    {
      name: 'novapoint-settings',
    }
  )
);
