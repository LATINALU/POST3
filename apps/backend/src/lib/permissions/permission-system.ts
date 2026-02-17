/**
 * Multi-Level Permission System
 * Handles permissions across Super Admin, Tenant, and User levels
 */

// ==================== ENUMS ====================

export enum PermissionLevel {
  SUPER_ADMIN = 'super_admin',
  TENANT_OWNER = 'tenant_owner',
  TENANT_MANAGER = 'tenant_manager',
  TENANT_SUPERVISOR = 'tenant_supervisor',
  TENANT_STAFF = 'tenant_staff',
}

export enum PermissionScope {
  SYSTEM = 'system',
  TENANT = 'tenant',
  INVENTORY = 'inventory',
  SALES = 'sales',
  CUSTOMERS = 'customers',
  REPORTS = 'reports',
  SETTINGS = 'settings',
  USERS = 'users',
  CATEGORIES = 'categories',
  PRODUCTS = 'products',
  ORDERS = 'orders',
  RESTAURANT = 'restaurant',
}

export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  MANAGE = 'manage',
  CONFIGURE = 'configure',
  AUDIT = 'audit',
  EXPORT = 'export',
  IMPORT = 'import',
  REFUND = 'refund',
}

// ==================== TYPES ====================

export type Permission = `${PermissionScope}:${PermissionAction}` | '*:*';

export interface PermissionCheck {
  scope: PermissionScope;
  action: PermissionAction;
}

// ==================== DEFAULT PERMISSIONS BY LEVEL ====================

export const DEFAULT_PERMISSIONS: Record<PermissionLevel, Permission[]> = {
  [PermissionLevel.SUPER_ADMIN]: ['*:*'],

  [PermissionLevel.TENANT_OWNER]: [
    'tenant:manage',
    'inventory:create',
    'inventory:read',
    'inventory:update',
    'inventory:delete',
    'inventory:audit',
    'sales:create',
    'sales:read',
    'sales:update',
    'sales:delete',
    'sales:refund',
    'customers:create',
    'customers:read',
    'customers:update',
    'customers:delete',
    'reports:read',
    'reports:export',
    'settings:read',
    'settings:configure',
    'users:create',
    'users:read',
    'users:update',
    'users:delete',
    'users:manage',
    'categories:create',
    'categories:read',
    'categories:update',
    'categories:delete',
    'categories:manage',
    'products:create',
    'products:read',
    'products:update',
    'products:delete',
    'orders:create',
    'orders:read',
    'orders:update',
    'orders:delete',
    'restaurant:manage',
  ],

  [PermissionLevel.TENANT_MANAGER]: [
    'inventory:create',
    'inventory:read',
    'inventory:update',
    'inventory:manage',
    'sales:create',
    'sales:read',
    'sales:update',
    'sales:manage',
    'customers:create',
    'customers:read',
    'customers:update',
    'customers:manage',
    'reports:read',
    'settings:read',
    'users:read',
    'categories:create',
    'categories:read',
    'categories:update',
    'categories:manage',
    'products:create',
    'products:read',
    'products:update',
    'orders:create',
    'orders:read',
    'orders:update',
    'restaurant:read',
    'restaurant:update',
  ],

  [PermissionLevel.TENANT_SUPERVISOR]: [
    'inventory:read',
    'inventory:update',
    'sales:create',
    'sales:read',
    'sales:update',
    'customers:read',
    'customers:update',
    'reports:read',
    'categories:read',
    'categories:update',
    'products:read',
    'products:update',
    'orders:create',
    'orders:read',
    'orders:update',
    'restaurant:read',
  ],

  [PermissionLevel.TENANT_STAFF]: [
    'sales:create',
    'sales:read',
    'inventory:read',
    'customers:read',
    'categories:read',
    'products:read',
    'orders:create',
    'orders:read',
    'restaurant:read',
  ],
};

// ==================== ROLE MAPPINGS ====================

export const TENANT_ROLE_TO_LEVEL: Record<string, PermissionLevel> = {
  owner: PermissionLevel.TENANT_OWNER,
  admin: PermissionLevel.TENANT_OWNER,
  manager: PermissionLevel.TENANT_MANAGER,
  supervisor: PermissionLevel.TENANT_SUPERVISOR,
  cashier: PermissionLevel.TENANT_STAFF,
  waiter: PermissionLevel.TENANT_STAFF,
  inventory: PermissionLevel.TENANT_SUPERVISOR,
  readonly: PermissionLevel.TENANT_STAFF,
};

// ==================== PERMISSION MATRIX ====================

export const PERMISSION_MATRIX = {
  owner: {
    tenant: ['manage'],
    inventory: ['create', 'read', 'update', 'delete', 'audit'],
    sales: ['create', 'read', 'update', 'delete', 'refund'],
    customers: ['create', 'read', 'update', 'delete'],
    reports: ['read', 'export'],
    settings: ['read', 'update', 'configure'],
    users: ['create', 'read', 'update', 'delete', 'manage'],
    categories: ['create', 'read', 'update', 'delete'],
    products: ['create', 'read', 'update', 'delete'],
    orders: ['create', 'read', 'update', 'delete'],
    restaurant: ['manage', 'read', 'update'],
  },
  admin: {
    inventory: ['create', 'read', 'update', 'delete'],
    sales: ['create', 'read', 'update', 'delete'],
    customers: ['create', 'read', 'update'],
    reports: ['read', 'export'],
    settings: ['read'],
    users: ['create', 'read', 'update'],
    categories: ['create', 'read', 'update'],
    products: ['create', 'read', 'update'],
    orders: ['create', 'read', 'update'],
    restaurant: ['read', 'update'],
  },
  manager: {
    inventory: ['create', 'read', 'update'],
    sales: ['create', 'read', 'update'],
    customers: ['create', 'read', 'update'],
    reports: ['read'],
    categories: ['read', 'update'],
    products: ['read', 'update'],
    orders: ['create', 'read', 'update'],
    restaurant: ['read', 'update'],
  },
  supervisor: {
    inventory: ['read', 'update'],
    sales: ['create', 'read'],
    customers: ['read'],
    reports: ['read'],
    categories: ['read'],
    products: ['read'],
    orders: ['create', 'read', 'update'],
    restaurant: ['read'],
  },
  cashier: {
    sales: ['create', 'read'],
    inventory: ['read'],
    customers: ['read'],
    products: ['read'],
    orders: ['create', 'read'],
  },
  waiter: {
    orders: ['create', 'read', 'update'],
    products: ['read'],
    restaurant: ['read'],
  },
  inventory: {
    inventory: ['create', 'read', 'update'],
    products: ['read', 'update'],
    categories: ['read'],
  },
  readonly: {
    inventory: ['read'],
    sales: ['read'],
    customers: ['read'],
    products: ['read'],
    categories: ['read'],
    orders: ['read'],
  },
} as const;

// ==================== HELPER FUNCTIONS ====================

/**
 * Check if user has specific permission
 */
export function hasPermission(
  userPermissions: Permission[],
  requiredScope: PermissionScope,
  requiredAction: PermissionAction
): boolean {
  const requiredPermission: Permission = `${requiredScope}:${requiredAction}`;

  return userPermissions.some((permission) => {
    if (permission === '*:*') return true;
    if (permission === requiredPermission) return true;

    // Check wildcard patterns
    const [scope, action] = permission.split(':');
    if (scope === requiredScope && action === '*') return true;
    if (scope === '*' && action === requiredAction) return true;

    return false;
  });
}

/**
 * Get all permissions for a role
 */
export function getPermissionsForRole(role: string): Permission[] {
  const level = TENANT_ROLE_TO_LEVEL[role];
  if (!level) return [];
  return DEFAULT_PERMISSIONS[level] || [];
}

/**
 * Merge default and custom permissions
 */
export function mergePermissions(
  role: string,
  customPermissions?: string[] | null
): Permission[] {
  const defaultPerms = getPermissionsForRole(role);
  const customPerms = customPermissions || [];

  return [...new Set([...defaultPerms, ...customPerms])] as Permission[];
}

/**
 * Check role hierarchy
 */
export function isHigherRole(targetRole: string, userRole: string): boolean {
  const hierarchy = [
    'owner',
    'admin',
    'manager',
    'supervisor',
    'cashier',
    'waiter',
    'inventory',
    'readonly',
  ];
  return hierarchy.indexOf(targetRole) < hierarchy.indexOf(userRole);
}

/**
 * Check if role can manage users
 */
export function canManageUsers(role: string): boolean {
  return ['owner', 'admin'].includes(role);
}

/**
 * Check if role can manage settings
 */
export function canManageSettings(role: string): boolean {
  return ['owner', 'admin'].includes(role);
}

/**
 * Parse permission string
 */
export function parsePermission(permission: string): PermissionCheck | null {
  const parts = permission.split(':');
  if (parts.length !== 2) return null;

  const [scope, action] = parts;
  if (!Object.values(PermissionScope).includes(scope as PermissionScope)) return null;
  if (!Object.values(PermissionAction).includes(action as PermissionAction)) return null;

  return {
    scope: scope as PermissionScope,
    action: action as PermissionAction,
  };
}
