'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ==========================================
// TYPES
// ==========================================

export type MasterRole = 'superadmin' | 'admin' | 'support';
export type TenantUserRole = 'owner' | 'manager' | 'supervisor' | 'cashier' | 'inventory' | 'waiter';
export type BusinessType = 'restaurant' | 'grocery' | 'hardware' | 'clothing' | 'cleaning' | 'electronics' | 'stationery' | 'beauty' | 'bakery' | 'pharmacy_otc' | 'general';

export interface MasterUser {
  id: string;
  email: string;
  fullName: string;
  role: MasterRole;
  avatar?: string;
  twoFactorEnabled: boolean;
}

export interface Tenant {
  id: string;
  name: string;
  subdomain?: string;
  businessType: BusinessType;
  logo?: string;
  address?: string;
  phone?: string;
  isActive: boolean;
  activeUsers?: number;
  lastAccess?: Date;
}

export interface TenantUser {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  avatar?: string;
  defaultRole: TenantUserRole;
  requiresPin: boolean;
  roles: TenantRole[];
  permissions: string[];
}

export interface TenantRole {
  id: string;
  name: string;
  description?: string;
  color?: string;
  permissions: string[];
}

export interface MasterAuthState {
  isAuthenticated: boolean;
  user: MasterUser | null;
  token: string | null;
  accessibleTenants: Tenant[];
}

export interface TenantAuthState {
  isAuthenticated: boolean;
  tenant: Tenant | null;
  user: TenantUser | null;
  token: string | null;
}

// ==========================================
// PERMISSIONS
// ==========================================

export const PERMISSIONS = {
  SALES: {
    CREATE: 'sales:create',
    VIEW: 'sales:view',
    EDIT: 'sales:edit',
    CANCEL: 'sales:cancel',
    REFUND: 'sales:refund',
    EXPORT: 'sales:export',
    DISCOUNT: 'sales:discount',
  },
  INVENTORY: {
    VIEW: 'inventory:view',
    CREATE: 'inventory:create',
    EDIT: 'inventory:edit',
    DELETE: 'inventory:delete',
    STOCK_ADJUST: 'inventory:stock_adjust',
    REPORTS: 'inventory:reports',
  },
  CUSTOMERS: {
    VIEW: 'customers:view',
    CREATE: 'customers:create',
    EDIT: 'customers:edit',
    DELETE: 'customers:delete',
    CREDIT: 'customers:credit',
  },
  USERS: {
    VIEW: 'users:view',
    CREATE: 'users:create',
    EDIT: 'users:edit',
    DELETE: 'users:delete',
    ROLES: 'users:roles',
  },
  REPORTS: {
    SALES: 'reports:sales',
    INVENTORY: 'reports:inventory',
    FINANCIAL: 'reports:financial',
    EXPORT: 'reports:export',
  },
  SETTINGS: {
    VIEW: 'settings:view',
    EDIT: 'settings:edit',
    BUSINESS: 'settings:business',
  },
  RESTAURANT: {
    TABLES: 'restaurant:tables',
    KITCHEN: 'restaurant:kitchen',
    ORDERS: 'restaurant:orders',
  },
} as const;

export const ROLE_PERMISSIONS: Record<TenantUserRole, string[]> = {
  owner: Object.values(PERMISSIONS).flatMap(p => Object.values(p)),
  manager: [
    ...Object.values(PERMISSIONS.SALES),
    ...Object.values(PERMISSIONS.INVENTORY),
    ...Object.values(PERMISSIONS.CUSTOMERS),
    PERMISSIONS.USERS.VIEW,
    ...Object.values(PERMISSIONS.REPORTS),
    PERMISSIONS.SETTINGS.VIEW,
    ...Object.values(PERMISSIONS.RESTAURANT),
  ],
  supervisor: [
    ...Object.values(PERMISSIONS.SALES),
    PERMISSIONS.INVENTORY.VIEW,
    PERMISSIONS.INVENTORY.STOCK_ADJUST,
    ...Object.values(PERMISSIONS.CUSTOMERS),
    PERMISSIONS.REPORTS.SALES,
    ...Object.values(PERMISSIONS.RESTAURANT),
  ],
  cashier: [
    PERMISSIONS.SALES.CREATE,
    PERMISSIONS.SALES.VIEW,
    PERMISSIONS.INVENTORY.VIEW,
    PERMISSIONS.CUSTOMERS.VIEW,
    PERMISSIONS.RESTAURANT.TABLES,
    PERMISSIONS.RESTAURANT.ORDERS,
  ],
  inventory: [
    PERMISSIONS.INVENTORY.VIEW,
    PERMISSIONS.INVENTORY.EDIT,
    PERMISSIONS.INVENTORY.STOCK_ADJUST,
    PERMISSIONS.INVENTORY.REPORTS,
  ],
  waiter: [
    PERMISSIONS.SALES.CREATE,
    PERMISSIONS.SALES.VIEW,
    PERMISSIONS.RESTAURANT.TABLES,
    PERMISSIONS.RESTAURANT.ORDERS,
  ],
};

// ==========================================
// DEMO DATA
// ==========================================

const demoMasterUsers: MasterUser[] = [
  {
    id: 'master-1',
    email: 'superadmin@novapoint.com',
    fullName: 'Super Administrador',
    role: 'superadmin',
    twoFactorEnabled: true,
  },
  {
    id: 'master-2',
    email: 'admin@novapoint.com',
    fullName: 'Administrador General',
    role: 'admin',
    twoFactorEnabled: false,
  },
];

const demoTenants: Tenant[] = [
  {
    id: 'tenant-1',
    name: 'Taquería El Patrón',
    subdomain: 'elpatron',
    businessType: 'restaurant',
    logo: '🌮',
    address: 'Av. Insurgentes 123, CDMX',
    phone: '555-123-4567',
    isActive: true,
    activeUsers: 8,
    lastAccess: new Date(),
  },
  {
    id: 'tenant-2',
    name: 'Ferretería La Tuerca',
    subdomain: 'latuerca',
    businessType: 'hardware',
    logo: '🔧',
    address: 'Calle Reforma 456, Guadalajara',
    phone: '333-456-7890',
    isActive: true,
    activeUsers: 4,
    lastAccess: new Date(Date.now() - 86400000),
  },
  {
    id: 'tenant-3',
    name: 'Boutique Elegance',
    subdomain: 'elegance',
    businessType: 'clothing',
    logo: '👗',
    address: 'Centro Comercial Plaza, Monterrey',
    phone: '818-789-0123',
    isActive: true,
    activeUsers: 6,
    lastAccess: new Date(Date.now() - 172800000),
  },
  {
    id: 'tenant-4',
    name: 'Abarrotes Don Pepe',
    subdomain: 'donpepe',
    businessType: 'grocery',
    logo: '🛒',
    address: 'Calle Principal 789, Puebla',
    phone: '222-321-6549',
    isActive: true,
    activeUsers: 3,
    lastAccess: new Date(Date.now() - 259200000),
  },
  {
    id: 'tenant-5',
    name: 'Limpieza Total',
    subdomain: 'limpiezatotal',
    businessType: 'cleaning',
    logo: '🧹',
    address: 'Av. Universidad 321, Querétaro',
    phone: '442-654-9870',
    isActive: true,
    activeUsers: 2,
  },
];

const demoTenantUsers: Record<string, TenantUser[]> = {
  'tenant-1': [
    {
      id: 'user-1-1',
      username: 'carlos.patron',
      fullName: 'Carlos Hernández',
      email: 'carlos@elpatron.com',
      avatar: undefined,
      defaultRole: 'owner',
      requiresPin: false,
      roles: [{ id: 'role-1', name: 'Dueño', color: '#8B5CF6', permissions: ROLE_PERMISSIONS.owner }],
      permissions: ROLE_PERMISSIONS.owner,
    },
    {
      id: 'user-1-2',
      username: 'maria.gerente',
      fullName: 'María López',
      email: 'maria@elpatron.com',
      defaultRole: 'manager',
      requiresPin: true,
      roles: [{ id: 'role-2', name: 'Gerente', color: '#3B82F6', permissions: ROLE_PERMISSIONS.manager }],
      permissions: ROLE_PERMISSIONS.manager,
    },
    {
      id: 'user-1-3',
      username: 'juan.cajero',
      fullName: 'Juan Pérez',
      defaultRole: 'cashier',
      requiresPin: true,
      roles: [{ id: 'role-3', name: 'Cajero', color: '#22C55E', permissions: ROLE_PERMISSIONS.cashier }],
      permissions: ROLE_PERMISSIONS.cashier,
    },
    {
      id: 'user-1-4',
      username: 'ana.mesera',
      fullName: 'Ana García',
      defaultRole: 'waiter',
      requiresPin: true,
      roles: [{ id: 'role-4', name: 'Mesero', color: '#F59E0B', permissions: ROLE_PERMISSIONS.waiter }],
      permissions: ROLE_PERMISSIONS.waiter,
    },
  ],
  'tenant-2': [
    {
      id: 'user-2-1',
      username: 'roberto.owner',
      fullName: 'Roberto Sánchez',
      email: 'roberto@latuerca.com',
      defaultRole: 'owner',
      requiresPin: false,
      roles: [{ id: 'role-1', name: 'Dueño', color: '#8B5CF6', permissions: ROLE_PERMISSIONS.owner }],
      permissions: ROLE_PERMISSIONS.owner,
    },
    {
      id: 'user-2-2',
      username: 'pedro.vendedor',
      fullName: 'Pedro Ramírez',
      defaultRole: 'cashier',
      requiresPin: true,
      roles: [{ id: 'role-3', name: 'Vendedor', color: '#22C55E', permissions: ROLE_PERMISSIONS.cashier }],
      permissions: ROLE_PERMISSIONS.cashier,
    },
  ],
  'tenant-3': [
    {
      id: 'user-3-1',
      username: 'laura.owner',
      fullName: 'Laura Jiménez',
      email: 'laura@elegance.com',
      defaultRole: 'owner',
      requiresPin: false,
      roles: [{ id: 'role-1', name: 'Dueña', color: '#8B5CF6', permissions: ROLE_PERMISSIONS.owner }],
      permissions: ROLE_PERMISSIONS.owner,
    },
  ],
  'tenant-4': [
    {
      id: 'user-4-1',
      username: 'jose.owner',
      fullName: 'José Martínez',
      email: 'jose@donpepe.com',
      defaultRole: 'owner',
      requiresPin: false,
      roles: [{ id: 'role-1', name: 'Dueño', color: '#8B5CF6', permissions: ROLE_PERMISSIONS.owner }],
      permissions: ROLE_PERMISSIONS.owner,
    },
  ],
  'tenant-5': [
    {
      id: 'user-5-1',
      username: 'miguel.owner',
      fullName: 'Miguel Torres',
      email: 'miguel@limpiezatotal.com',
      defaultRole: 'owner',
      requiresPin: false,
      roles: [{ id: 'role-1', name: 'Dueño', color: '#8B5CF6', permissions: ROLE_PERMISSIONS.owner }],
      permissions: ROLE_PERMISSIONS.owner,
    },
  ],
};

// ==========================================
// STORE
// ==========================================

interface MultiAuthState {
  // Master Auth
  masterAuth: MasterAuthState;
  // Tenant Auth
  tenantAuth: TenantAuthState;
  // Auth Level
  authLevel: 'none' | 'master' | 'tenant';
  // 2FA State
  requires2FA: boolean;
  tempToken: string | null;
  
  // Master Actions
  masterLogin: (email: string, password: string) => Promise<{ success: boolean; requires2FA?: boolean; error?: string }>;
  verify2FA: (code: string) => Promise<{ success: boolean; error?: string }>;
  masterLogout: () => void;
  
  // Tenant Actions
  selectTenant: (tenantId: string) => Promise<{ success: boolean; users: TenantUser[]; error?: string }>;
  getTenantUsers: (tenantId: string) => TenantUser[];
  loginAsTenantUser: (userId: string, pin?: string) => Promise<{ success: boolean; error?: string }>;
  tenantLogout: () => void;
  
  // Permission Helpers
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  
  // Full Logout
  fullLogout: () => void;
  
  // Switch Context
  switchToMasterDashboard: () => void;
  switchUser: () => void;
  
  // Tenant CRUD
  addTenant: (tenant: Omit<Tenant, 'id'>) => void;
  updateTenant: (id: string, updates: Partial<Tenant>) => void;
  deleteTenant: (id: string) => void;
  resetTenantsToDemo: () => void;
  clearAllTenants: () => void;
}

const initialMasterAuth: MasterAuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
  accessibleTenants: [],
};

const initialTenantAuth: TenantAuthState = {
  isAuthenticated: false,
  tenant: null,
  user: null,
  token: null,
};

export const useMultiAuthStore = create<MultiAuthState>()(
  persist(
    (set, get) => ({
      masterAuth: initialMasterAuth,
      tenantAuth: initialTenantAuth,
      authLevel: 'none',
      requires2FA: false,
      tempToken: null,

      // Master Login
      masterLogin: async (email, password) => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const user = demoMasterUsers.find(
          u => u.email === email && (password === 'admin123' || password === 'super123')
        );
        
        if (!user) {
          return { success: false, error: 'Credenciales incorrectas' };
        }
        
        if (user.twoFactorEnabled) {
          set({ requires2FA: true, tempToken: 'temp-token-' + user.id });
          return { success: true, requires2FA: true };
        }
        
        // Login successful without 2FA
        set({
          masterAuth: {
            isAuthenticated: true,
            user,
            token: 'master-token-' + user.id,
            accessibleTenants: demoTenants,
          },
          authLevel: 'master',
          requires2FA: false,
          tempToken: null,
        });
        
        return { success: true };
      },

      // Verify 2FA
      verify2FA: async (code) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Demo: accept any 6-digit code
        if (code.length !== 6 || !/^\d+$/.test(code)) {
          return { success: false, error: 'Código inválido' };
        }
        
        const { tempToken } = get();
        if (!tempToken) {
          return { success: false, error: 'Sesión expirada' };
        }
        
        const userId = tempToken.replace('temp-token-', '');
        const user = demoMasterUsers.find(u => u.id === userId);
        
        if (!user) {
          return { success: false, error: 'Usuario no encontrado' };
        }
        
        set({
          masterAuth: {
            isAuthenticated: true,
            user,
            token: 'master-token-' + user.id,
            accessibleTenants: demoTenants,
          },
          authLevel: 'master',
          requires2FA: false,
          tempToken: null,
        });
        
        return { success: true };
      },

      // Master Logout
      masterLogout: () => {
        set({
          masterAuth: initialMasterAuth,
          tenantAuth: initialTenantAuth,
          authLevel: 'none',
          requires2FA: false,
          tempToken: null,
        });
      },

      // Select Tenant
      selectTenant: async (tenantId) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const tenant = demoTenants.find(t => t.id === tenantId);
        if (!tenant) {
          return { success: false, users: [], error: 'Negocio no encontrado' };
        }
        
        const users = demoTenantUsers[tenantId] || [];
        
        set(state => ({
          tenantAuth: {
            ...state.tenantAuth,
            tenant,
          },
        }));
        
        return { success: true, users };
      },

      // Get Tenant Users
      getTenantUsers: (tenantId) => {
        return demoTenantUsers[tenantId] || [];
      },

      // Login as Tenant User
      loginAsTenantUser: async (userId, pin) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const { tenantAuth } = get();
        if (!tenantAuth.tenant) {
          return { success: false, error: 'Selecciona un negocio primero' };
        }
        
        const users = demoTenantUsers[tenantAuth.tenant.id] || [];
        const user = users.find(u => u.id === userId);
        
        if (!user) {
          return { success: false, error: 'Usuario no encontrado' };
        }
        
        // Verify PIN if required
        if (user.requiresPin) {
          if (!pin || pin.length !== 6) {
            return { success: false, error: 'PIN requerido (6 dígitos)' };
          }
          // Demo: accept any 6-digit PIN
        }
        
        set({
          tenantAuth: {
            isAuthenticated: true,
            tenant: tenantAuth.tenant,
            user,
            token: 'tenant-token-' + user.id,
          },
          authLevel: 'tenant',
        });
        
        return { success: true };
      },

      // Tenant Logout
      tenantLogout: () => {
        set(state => ({
          tenantAuth: {
            ...initialTenantAuth,
            tenant: state.tenantAuth.tenant,
          },
          authLevel: 'master',
        }));
      },

      // Permission Helpers
      hasPermission: (permission) => {
        const { tenantAuth } = get();
        if (!tenantAuth.user) return false;
        return tenantAuth.user.permissions.includes(permission);
      },

      hasAnyPermission: (permissions) => {
        const { tenantAuth } = get();
        if (!tenantAuth.user) return false;
        return permissions.some(p => tenantAuth.user!.permissions.includes(p));
      },

      hasAllPermissions: (permissions) => {
        const { tenantAuth } = get();
        if (!tenantAuth.user) return false;
        return permissions.every(p => tenantAuth.user!.permissions.includes(p));
      },

      // Full Logout
      fullLogout: () => {
        set({
          masterAuth: initialMasterAuth,
          tenantAuth: initialTenantAuth,
          authLevel: 'none',
          requires2FA: false,
          tempToken: null,
        });
      },

      // Switch to Master Dashboard
      switchToMasterDashboard: () => {
        set(state => ({
          tenantAuth: initialTenantAuth,
          authLevel: 'master',
        }));
      },

      // Switch User (within same tenant)
      switchUser: () => {
        set(state => ({
          tenantAuth: {
            ...state.tenantAuth,
            isAuthenticated: false,
            user: null,
            token: null,
          },
        }));
      },

      // Tenant CRUD
      addTenant: (newTenant) => {
        const id = 'tenant-' + Date.now();
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: [
              ...state.masterAuth.accessibleTenants,
              { ...newTenant, id },
            ],
          },
        }));
      },

      updateTenant: (id, updates) => {
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: state.masterAuth.accessibleTenants.map(t =>
              t.id === id ? { ...t, ...updates } : t
            ),
          },
        }));
      },

      deleteTenant: (id) => {
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: state.masterAuth.accessibleTenants.filter(t => t.id !== id),
          },
        }));
      },

      resetTenantsToDemo: () => {
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: demoTenants,
          },
        }));
      },

      clearAllTenants: () => {
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: [],
          },
        }));
      },
    }),
    {
      name: 'novapoint-multi-auth',
      partialize: (state) => ({
        masterAuth: state.masterAuth,
        tenantAuth: state.tenantAuth,
        authLevel: state.authLevel,
      }),
    }
  )
);
