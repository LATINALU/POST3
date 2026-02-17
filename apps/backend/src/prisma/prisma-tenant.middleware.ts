import { Prisma } from '@prisma/client';

/**
 * Prisma Middleware for Multi-Tenant Isolation
 * 
 * This middleware automatically injects tenantId into all queries
 * to prevent data leakage between tenants.
 * 
 * CRITICAL: This ensures that a query without explicit tenantId
 * cannot accidentally access another tenant's data.
 */

// Models that require tenant isolation
const TENANT_SCOPED_MODELS = [
  'Category',
  'Product',
  'Sale',
  'SaleItem',
  'SalePayment',
  'Customer',
  'CustomerTag',
  'CustomerTagAssignment',
  'Ticket',
  'StockMovement',
  'TenantUser',
  'TenantRole',
  'TenantUserRoleAssignment',
  'TenantFeature',
  'TenantSettings',
  'TenantLoginAudit',
  'DailySalesReport',
  'Invoice',
  'InvoiceItem',
  'ProductVariant',
  'ClothingProductData',
  'ElectronicsProductData',
  'PharmacyProductData',
  'GroceryProductData',
  'HardwareProductData',
  'RestaurantProductData',
  'BeautyProductData',
];

// Models that use productId instead of tenantId (get tenant from product)
const PRODUCT_SCOPED_MODELS = [
  'ProductVariant',
  'ClothingProductData',
  'ElectronicsProductData',
  'PharmacyProductData',
  'GroceryProductData',
  'HardwareProductData',
  'RestaurantProductData',
  'BeautyProductData',
];

// Context holder for current tenant
export class TenantContext {
  private static currentTenantId: string | null = null;

  static setTenantId(tenantId: string | null): void {
    this.currentTenantId = tenantId;
  }

  static getTenantId(): string | null {
    return this.currentTenantId;
  }

  static requireTenantId(): string {
    if (!this.currentTenantId) {
      throw new Error('Tenant context not set. Ensure tenant middleware is applied.');
    }
    return this.currentTenantId;
  }

  static clear(): void {
    this.currentTenantId = null;
  }
}

/**
 * Creates the tenant isolation middleware
 */
export function createTenantMiddleware(): Prisma.Middleware {
  return async (params, next) => {
    const tenantId = TenantContext.getTenantId();

    // Skip if no tenant context (system operations, master admin)
    if (!tenantId) {
      return next(params);
    }

    // Skip if model doesn't require tenant isolation
    if (!params.model || !TENANT_SCOPED_MODELS.includes(params.model)) {
      return next(params);
    }

    // Skip product-scoped models (they get tenant through product relation)
    if (PRODUCT_SCOPED_MODELS.includes(params.model)) {
      return next(params);
    }

    // Apply tenant filter based on action
    switch (params.action) {
      case 'findUnique':
      case 'findFirst':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        break;

      case 'findMany':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        break;

      case 'create':
        params.args.data = {
          ...params.args.data,
          tenantId,
        };
        break;

      case 'createMany':
        if (Array.isArray(params.args.data)) {
          params.args.data = params.args.data.map((item: any) => ({
            ...item,
            tenantId,
          }));
        } else {
          params.args.data = {
            ...params.args.data,
            tenantId,
          };
        }
        break;

      case 'update':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        break;

      case 'updateMany':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        break;

      case 'delete':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        break;

      case 'deleteMany':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        break;

      case 'upsert':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        params.args.create = {
          ...params.args.create,
          tenantId,
        };
        break;

      case 'count':
      case 'aggregate':
      case 'groupBy':
        params.args.where = {
          ...params.args.where,
          tenantId,
        };
        break;
    }

    return next(params);
  };
}

/**
 * Middleware to log all database operations (for debugging)
 */
export function createQueryLoggingMiddleware(): Prisma.Middleware {
  return async (params, next) => {
    const before = Date.now();
    const result = await next(params);
    const after = Date.now();

    console.log(
      `[Prisma] ${params.model}.${params.action} took ${after - before}ms`,
    );

    return result;
  };
}

/**
 * Middleware to prevent accidental data exposure
 * Throws error if trying to access tenant-scoped data without tenant context
 */
export function createStrictTenantMiddleware(): Prisma.Middleware {
  return async (params, next) => {
    const tenantId = TenantContext.getTenantId();

    // Check if this is a tenant-scoped model
    if (params.model && TENANT_SCOPED_MODELS.includes(params.model)) {
      // Skip product-scoped models
      if (PRODUCT_SCOPED_MODELS.includes(params.model)) {
        return next(params);
      }

      // For read operations, require tenant context
      const readActions = ['findUnique', 'findFirst', 'findMany', 'count', 'aggregate', 'groupBy'];
      
      if (readActions.includes(params.action) && !tenantId) {
        // Check if tenantId is explicitly in the where clause
        const hasTenantInWhere = params.args?.where?.tenantId !== undefined;
        
        if (!hasTenantInWhere) {
          throw new Error(
            `SECURITY: Attempted to access ${params.model} without tenant context. ` +
            `Either set TenantContext.setTenantId() or include tenantId in where clause.`
          );
        }
      }
    }

    return next(params);
  };
}

/**
 * Soft delete middleware
 * Instead of deleting, sets isActive = false and deletedAt timestamp
 */
export function createSoftDeleteMiddleware(
  modelsWithSoftDelete: string[] = ['Product', 'Category', 'Customer', 'TenantUser']
): Prisma.Middleware {
  return async (params, next) => {
    if (!params.model || !modelsWithSoftDelete.includes(params.model)) {
      return next(params);
    }

    if (params.action === 'delete') {
      // Change action to update
      params.action = 'update';
      params.args.data = {
        isActive: false,
        deletedAt: new Date(),
      };
    }

    if (params.action === 'deleteMany') {
      // Change action to updateMany
      params.action = 'updateMany';
      params.args.data = {
        isActive: false,
        deletedAt: new Date(),
      };
    }

    // For find operations, exclude soft-deleted records by default
    if (['findUnique', 'findFirst', 'findMany'].includes(params.action)) {
      if (!params.args.where) {
        params.args.where = {};
      }
      
      // Only add isActive filter if not explicitly set
      if (params.args.where.isActive === undefined) {
        params.args.where.isActive = true;
      }
    }

    return next(params);
  };
}

/**
 * Example usage in PrismaService:
 * 
 * @Injectable()
 * export class PrismaService extends PrismaClient implements OnModuleInit {
 *   constructor() {
 *     super();
 *     
 *     // Apply middlewares
 *     this.$use(createStrictTenantMiddleware());
 *     this.$use(createTenantMiddleware());
 *     this.$use(createSoftDeleteMiddleware());
 *     
 *     // Optional: logging in development
 *     if (process.env.NODE_ENV === 'development') {
 *       this.$use(createQueryLoggingMiddleware());
 *     }
 *   }
 * }
 * 
 * // In a request handler or service:
 * TenantContext.setTenantId(req.user.tenantId);
 * try {
 *   // All queries will be automatically scoped to this tenant
 *   const products = await prisma.product.findMany();
 * } finally {
 *   TenantContext.clear();
 * }
 */
