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

export interface Branch {
  id: string;
  tenantId: string;
  name: string;
  code: string; // Código único de sucursal (ej: SUC001)
  address?: string;
  phone?: string;
  isMain: boolean; // Sucursal principal
  isActive: boolean;
  createdAt: Date;
}

export interface Tenant {
  id: string;
  seedId: string; // ID único de 6 caracteres asignado por sistema
  name: string;
  subdomain?: string;
  businessType: BusinessType;
  logo?: string;
  address?: string;
  phone?: string;
  isActive: boolean;
  activeUsers?: number;
  lastAccess?: Date;
  branches?: Branch[]; // Sucursales de la cadena
  createdAt?: Date;
}

export interface TenantUser {
  id: string;
  tenantId: string;
  branchId?: string; // Sucursal asignada (null = todas)
  username: string;
  fullName: string;
  email?: string;
  phone?: string;
  avatar?: string;
  defaultRole: TenantUserRole;
  pin?: string; // PIN de 4-6 dígitos para acceso rápido
  requiresPin: boolean;
  roles: TenantRole[];
  permissions: string[];
  isActive: boolean;
  createdAt?: Date;
  lastLogin?: Date;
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
// PERMISSIONS (These are constants, not demo data)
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
// API SERVICE (Replace with real API calls)
// ==========================================

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const AuthAPI = {
  masterLogin: async (email: string, password: string): Promise<ApiResponse<{ user: MasterUser; token: string; tenants: Tenant[]; requires2FA?: boolean }>> => {
    try {
      const response = await fetch('/api/auth/master/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.message || 'Credenciales incorrectas' };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },

  verify2FA: async (tempToken: string, code: string): Promise<ApiResponse<{ user: MasterUser; token: string; tenants: Tenant[] }>> => {
    try {
      const response = await fetch('/api/auth/master/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tempToken, code }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.message || 'Código inválido' };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },

  getTenants: async (token: string): Promise<ApiResponse<Tenant[]>> => {
    try {
      const response = await fetch('/api/tenants', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (!response.ok) {
        return { success: false, error: 'Error al cargar negocios' };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },

  getTenantUsers: async (token: string, tenantId: string): Promise<ApiResponse<TenantUser[]>> => {
    try {
      const response = await fetch(`/api/tenants/${tenantId}/users`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (!response.ok) {
        return { success: false, error: 'Error al cargar usuarios' };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },

  tenantUserLogin: async (token: string, tenantId: string, userId: string, pin?: string): Promise<ApiResponse<{ user: TenantUser; token: string }>> => {
    try {
      const response = await fetch(`/api/tenants/${tenantId}/auth/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, pin }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.message || 'Error de autenticación' };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },

  createTenant: async (token: string, tenant: Omit<Tenant, 'id'>): Promise<ApiResponse<Tenant>> => {
    try {
      const response = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(tenant),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.message || 'Error al crear negocio' };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },

  updateTenant: async (token: string, id: string, updates: Partial<Tenant>): Promise<ApiResponse<Tenant>> => {
    try {
      const response = await fetch(`/api/tenants/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.message || 'Error al actualizar negocio' };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },

  deleteTenant: async (token: string, id: string): Promise<ApiResponse<void>> => {
    try {
      const response = await fetch(`/api/tenants/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.message || 'Error al eliminar negocio' };
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Error de conexión' };
    }
  },
};

// ==========================================
// STORE
// ==========================================

interface LoadingState {
  masterLogin: boolean;
  tenants: boolean;
  tenantUsers: boolean;
  tenantLogin: boolean;
}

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
  // Loading States
  loading: LoadingState;
  // Error State
  error: string | null;
  // Tenant Users Cache
  tenantUsersCache: Record<string, TenantUser[]>;
  
  // Master Actions
  masterLogin: (email: string, password: string) => Promise<{ success: boolean; requires2FA?: boolean; error?: string }>;
  verify2FA: (code: string) => Promise<{ success: boolean; error?: string }>;
  masterLogout: () => void;
  
  // Tenant Actions
  loadTenants: () => Promise<void>;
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
  addTenant: (tenant: Omit<Tenant, 'id'>) => Promise<{ success: boolean; error?: string }>;
  updateTenant: (id: string, updates: Partial<Tenant>) => Promise<{ success: boolean; error?: string }>;
  deleteTenant: (id: string) => Promise<{ success: boolean; error?: string }>;
  
  // Clear error
  clearError: () => void;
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

const initialLoading: LoadingState = {
  masterLogin: false,
  tenants: false,
  tenantUsers: false,
  tenantLogin: false,
};

export const useMultiAuthStore = create<MultiAuthState>()(
  persist(
    (set, get) => ({
      masterAuth: initialMasterAuth,
      tenantAuth: initialTenantAuth,
      authLevel: 'none',
      requires2FA: false,
      tempToken: null,
      loading: initialLoading,
      error: null,
      tenantUsersCache: {},

      // Master Login
      masterLogin: async (email, password) => {
        set({ loading: { ...get().loading, masterLogin: true }, error: null });
        
        const result = await AuthAPI.masterLogin(email, password);
        
        if (!result.success) {
          set({ loading: { ...get().loading, masterLogin: false }, error: result.error });
          return { success: false, error: result.error };
        }
        
        if (result.data?.requires2FA) {
          set({ 
            requires2FA: true, 
            tempToken: result.data.token,
            loading: { ...get().loading, masterLogin: false },
          });
          return { success: true, requires2FA: true };
        }
        
        set({
          masterAuth: {
            isAuthenticated: true,
            user: result.data!.user,
            token: result.data!.token,
            accessibleTenants: result.data!.tenants || [],
          },
          authLevel: 'master',
          requires2FA: false,
          tempToken: null,
          loading: { ...get().loading, masterLogin: false },
        });
        
        return { success: true };
      },

      // Verify 2FA
      verify2FA: async (code) => {
        const { tempToken } = get();
        if (!tempToken) {
          return { success: false, error: 'Sesión expirada' };
        }
        
        set({ loading: { ...get().loading, masterLogin: true }, error: null });
        
        const result = await AuthAPI.verify2FA(tempToken, code);
        
        if (!result.success) {
          set({ loading: { ...get().loading, masterLogin: false }, error: result.error });
          return { success: false, error: result.error };
        }
        
        set({
          masterAuth: {
            isAuthenticated: true,
            user: result.data!.user,
            token: result.data!.token,
            accessibleTenants: result.data!.tenants || [],
          },
          authLevel: 'master',
          requires2FA: false,
          tempToken: null,
          loading: { ...get().loading, masterLogin: false },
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
          tenantUsersCache: {},
          error: null,
        });
      },

      // Load Tenants
      loadTenants: async () => {
        const { masterAuth } = get();
        if (!masterAuth.token) return;
        
        set({ loading: { ...get().loading, tenants: true }, error: null });
        
        const result = await AuthAPI.getTenants(masterAuth.token);
        
        if (result.success && result.data) {
          set(state => ({
            masterAuth: {
              ...state.masterAuth,
              accessibleTenants: result.data!,
            },
            loading: { ...state.loading, tenants: false },
          }));
        } else {
          set({ loading: { ...get().loading, tenants: false }, error: result.error });
        }
      },

      // Select Tenant
      selectTenant: async (tenantId) => {
        const { masterAuth, tenantUsersCache } = get();
        
        const tenant = masterAuth.accessibleTenants.find(t => t.id === tenantId);
        if (!tenant) {
          return { success: false, users: [], error: 'Negocio no encontrado' };
        }
        
        // Check cache first
        if (tenantUsersCache[tenantId]) {
          set(state => ({
            tenantAuth: {
              ...state.tenantAuth,
              tenant,
            },
          }));
          return { success: true, users: tenantUsersCache[tenantId] };
        }
        
        // Load from API
        set({ loading: { ...get().loading, tenantUsers: true }, error: null });
        
        const result = await AuthAPI.getTenantUsers(masterAuth.token!, tenantId);
        
        if (!result.success) {
          set({ loading: { ...get().loading, tenantUsers: false }, error: result.error });
          return { success: false, users: [], error: result.error };
        }
        
        const users = result.data || [];
        
        set(state => ({
          tenantAuth: {
            ...state.tenantAuth,
            tenant,
          },
          tenantUsersCache: {
            ...state.tenantUsersCache,
            [tenantId]: users,
          },
          loading: { ...state.loading, tenantUsers: false },
        }));
        
        return { success: true, users };
      },

      // Get Tenant Users (from cache)
      getTenantUsers: (tenantId) => {
        return get().tenantUsersCache[tenantId] || [];
      },

      // Login as Tenant User
      loginAsTenantUser: async (userId, pin) => {
        const { masterAuth, tenantAuth, tenantUsersCache } = get();
        
        if (!tenantAuth.tenant) {
          return { success: false, error: 'Selecciona un negocio primero' };
        }
        
        const users = tenantUsersCache[tenantAuth.tenant.id] || [];
        const user = users.find(u => u.id === userId);
        
        if (!user) {
          return { success: false, error: 'Usuario no encontrado' };
        }
        
        // Verify PIN if required
        if (user.requiresPin && (!pin || pin.length !== 6)) {
          return { success: false, error: 'PIN requerido (6 dígitos)' };
        }
        
        set({ loading: { ...get().loading, tenantLogin: true }, error: null });
        
        const result = await AuthAPI.tenantUserLogin(
          masterAuth.token!,
          tenantAuth.tenant.id,
          userId,
          pin
        );
        
        if (!result.success) {
          set({ loading: { ...get().loading, tenantLogin: false }, error: result.error });
          return { success: false, error: result.error };
        }
        
        set({
          tenantAuth: {
            isAuthenticated: true,
            tenant: tenantAuth.tenant,
            user: result.data!.user,
            token: result.data!.token,
          },
          authLevel: 'tenant',
          loading: { ...get().loading, tenantLogin: false },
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
          tenantUsersCache: {},
          error: null,
        });
      },

      // Switch to Master Dashboard
      switchToMasterDashboard: () => {
        set({
          tenantAuth: initialTenantAuth,
          authLevel: 'master',
        });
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
      addTenant: async (newTenant) => {
        const { masterAuth } = get();
        if (!masterAuth.token) {
          return { success: false, error: 'No autenticado' };
        }
        
        const result = await AuthAPI.createTenant(masterAuth.token, newTenant);
        
        if (!result.success) {
          return { success: false, error: result.error };
        }
        
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: [...state.masterAuth.accessibleTenants, result.data!],
          },
        }));
        
        return { success: true };
      },

      updateTenant: async (id, updates) => {
        const { masterAuth } = get();
        if (!masterAuth.token) {
          return { success: false, error: 'No autenticado' };
        }
        
        const result = await AuthAPI.updateTenant(masterAuth.token, id, updates);
        
        if (!result.success) {
          return { success: false, error: result.error };
        }
        
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: state.masterAuth.accessibleTenants.map(t =>
              t.id === id ? { ...t, ...result.data } : t
            ),
          },
        }));
        
        return { success: true };
      },

      deleteTenant: async (id) => {
        const { masterAuth } = get();
        if (!masterAuth.token) {
          return { success: false, error: 'No autenticado' };
        }
        
        const result = await AuthAPI.deleteTenant(masterAuth.token, id);
        
        if (!result.success) {
          return { success: false, error: result.error };
        }
        
        set(state => ({
          masterAuth: {
            ...state.masterAuth,
            accessibleTenants: state.masterAuth.accessibleTenants.filter(t => t.id !== id),
          },
        }));
        
        return { success: true };
      },

      // Clear error
      clearError: () => {
        set({ error: null });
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
