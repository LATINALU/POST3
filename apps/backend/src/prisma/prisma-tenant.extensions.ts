/**
 * Prisma Tenant Extensions - Schema v2.1
 * 
 * Compatible con Prisma 5.x usando Client Extensions
 * Proporciona aislamiento automático de datos multi-tenant
 */

import { Prisma, PrismaClient } from '@prisma/client';

// ============================================
// CONFIGURACIÓN DE MODELOS TENANT-SCOPED
// ============================================

const TENANT_MODELS = [
  'Product',
  'Category', 
  'Sale',
  'SaleItem',
  'SalePayment',
  'Customer',
  'CustomerTag',
  'CustomerTagAssignment',
  'TenantUser',
  'TenantRole',
  'TenantUserRoleAssignment',
  'TenantFeature',
  'TenantSettings',
  'TenantLoginAudit',
  'DailySalesReport',
  'HourlySalesBucket',
  'Invoice',
  'InvoiceItem',
  'ProductVariant',
  'StockMovement',
  'Ticket',
] as const;

type TenantModel = (typeof TENANT_MODELS)[number];

function isTenantModel(model: string): model is TenantModel {
  return TENANT_MODELS.includes(model as TenantModel);
}

// ============================================
// CONTEXTO DE TENANT (AsyncLocalStorage para Node.js)
// ============================================

import { AsyncLocalStorage } from 'async_hooks';

interface TenantContextData {
  tenantId: string | null;
  userId?: string;
  isMasterAdmin?: boolean;
}

const tenantStorage = new AsyncLocalStorage<TenantContextData>();

export const TenantContext = {
  /**
   * Ejecuta una función dentro de un contexto de tenant
   */
  run<T>(context: TenantContextData, fn: () => T): T {
    return tenantStorage.run(context, fn);
  },

  /**
   * Obtiene el contexto actual del tenant
   */
  get(): TenantContextData | undefined {
    return tenantStorage.getStore();
  },

  /**
   * Obtiene el tenantId actual o lanza error si no existe
   */
  requireTenantId(): string {
    const context = tenantStorage.getStore();
    if (!context?.tenantId) {
      throw new Error(
        'SECURITY: Tenant context not set. ' +
        'Wrap your operation in TenantContext.run({ tenantId }, fn)'
      );
    }
    return context.tenantId;
  },

  /**
   * Obtiene el tenantId actual (puede ser null)
   */
  getTenantId(): string | null {
    return tenantStorage.getStore()?.tenantId ?? null;
  },

  /**
   * Verifica si el contexto actual es de un master admin
   */
  isMasterAdmin(): boolean {
    return tenantStorage.getStore()?.isMasterAdmin ?? false;
  },
};

// ============================================
// PRISMA EXTENSION PARA AISLAMIENTO MULTI-TENANT
// ============================================

export const tenantIsolationExtension = Prisma.defineExtension({
  name: 'tenant-isolation',
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const context = TenantContext.get();
        const tenantId = context?.tenantId;
        const isMasterAdmin = context?.isMasterAdmin;

        // Si es master admin, permitir acceso sin restricciones
        if (isMasterAdmin) {
          return query(args);
        }

        // Si no es un modelo tenant-scoped, ejecutar sin modificar
        if (!model || !isTenantModel(model)) {
          return query(args);
        }

        // Para modelos tenant-scoped, requerir tenantId
        if (!tenantId) {
          // Verificar si tenantId está explícito en el where
          const hasExplicitTenant = args?.where?.tenantId !== undefined;
          
          if (!hasExplicitTenant) {
            throw new Error(
              `SECURITY: Attempted to access ${model} without tenant context. ` +
              `Set tenant context with TenantContext.run() or include tenantId in query.`
            );
          }
          return query(args);
        }

        // Inyectar tenantId según la operación
        switch (operation) {
          // Operaciones de lectura
          case 'findUnique':
          case 'findUniqueOrThrow':
          case 'findFirst':
          case 'findFirstOrThrow':
          case 'findMany':
          case 'count':
          case 'aggregate':
          case 'groupBy':
            args.where = { ...args.where, tenantId };
            break;

          // Operaciones de escritura
          case 'create':
            args.data = { ...args.data, tenantId };
            break;

          case 'createMany':
            if (Array.isArray(args.data)) {
              args.data = args.data.map((item: Record<string, unknown>) => ({
                ...item,
                tenantId,
              }));
            } else {
              args.data = { ...args.data, tenantId };
            }
            break;

          // Operaciones de actualización
          case 'update':
          case 'updateMany':
            args.where = { ...args.where, tenantId };
            break;

          // Operaciones de eliminación
          case 'delete':
          case 'deleteMany':
            args.where = { ...args.where, tenantId };
            break;

          // Upsert
          case 'upsert':
            args.where = { ...args.where, tenantId };
            args.create = { ...args.create, tenantId };
            break;
        }

        return query(args);
      },
    },
  },
});

// ============================================
// PRISMA EXTENSION PARA SOFT DELETE
// ============================================

const SOFT_DELETE_MODELS = [
  'Product',
  'Category',
  'Customer',
  'TenantUser',
] as const;

export const softDeleteExtension = Prisma.defineExtension({
  name: 'soft-delete',
  query: {
    $allModels: {
      async delete({ model, args, query }) {
        if (!SOFT_DELETE_MODELS.includes(model as (typeof SOFT_DELETE_MODELS)[number])) {
          return query(args);
        }

        // Convertir delete en update con isActive = false
        return (query as any)({
          ...args,
          data: { isActive: false, deletedAt: new Date() },
        });
      },

      async deleteMany({ model, args, query }) {
        if (!SOFT_DELETE_MODELS.includes(model as (typeof SOFT_DELETE_MODELS)[number])) {
          return query(args);
        }

        // Convertir deleteMany en updateMany
        return (query as any)({
          ...args,
          data: { isActive: false, deletedAt: new Date() },
        });
      },

      async findMany({ model, args, query }) {
        if (!SOFT_DELETE_MODELS.includes(model as (typeof SOFT_DELETE_MODELS)[number])) {
          return query(args);
        }

        // Excluir registros soft-deleted por defecto
        if (args.where?.isActive === undefined) {
          args.where = { ...args.where, isActive: true };
        }

        return query(args);
      },

      async findFirst({ model, args, query }) {
        if (!SOFT_DELETE_MODELS.includes(model as (typeof SOFT_DELETE_MODELS)[number])) {
          return query(args);
        }

        if (args.where?.isActive === undefined) {
          args.where = { ...args.where, isActive: true };
        }

        return query(args);
      },
    },
  },
});

// ============================================
// PRISMA EXTENSION PARA LOGGING (Desarrollo)
// ============================================

export const queryLoggingExtension = Prisma.defineExtension({
  name: 'query-logging',
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const start = performance.now();
        const result = await query(args);
        const duration = performance.now() - start;

        if (duration > 100) {
          console.warn(
            `[SLOW QUERY] ${model}.${operation} took ${duration.toFixed(2)}ms`
          );
        } else if (process.env.LOG_QUERIES === 'true') {
          console.log(
            `[Query] ${model}.${operation} - ${duration.toFixed(2)}ms`
          );
        }

        return result;
      },
    },
  },
});

// ============================================
// FACTORY PARA CREAR PRISMA CLIENT EXTENDIDO
// ============================================

export function createExtendedPrismaClient() {
  const prisma = new PrismaClient();

  // Aplicar extensiones en orden (el orden importa)
  const extendedPrisma = prisma
    .$extends(tenantIsolationExtension)
    .$extends(softDeleteExtension);

  // Agregar logging solo en desarrollo
  if (process.env.NODE_ENV === 'development') {
    return extendedPrisma.$extends(queryLoggingExtension);
  }

  return extendedPrisma;
}

// ============================================
// EXPRESS MIDDLEWARE
// ============================================

import { Request, Response, NextFunction } from 'express';

export function tenantMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Obtener tenantId de header, JWT o query
  const tenantId = 
    (req.headers['x-tenant-id'] as string) ||
    (req as any).user?.tenantId ||
    (req.query.tenantId as string);

  // Verificar si la ruta requiere tenant
  const requiresTenant = req.path.startsWith('/api/tenant/') ||
                         req.path.startsWith('/api/pos/') ||
                         req.path.startsWith('/api/restaurant/');

  if (requiresTenant && !tenantId) {
    return res.status(400).json({
      error: 'Tenant ID required',
      code: 'TENANT_REQUIRED',
    });
  }

  // Verificar si es master admin
  const isMasterAdmin = (req as any).user?.role === 'superadmin' ||
                        (req as any).user?.role === 'admin';

  // Ejecutar el resto del request dentro del contexto de tenant
  TenantContext.run(
    {
      tenantId: tenantId || null,
      userId: (req as any).user?.id,
      isMasterAdmin,
    },
    () => next()
  );
}

// ============================================
// NESTJS INTERCEPTOR (Alternativa)
// ============================================

// Para usar con NestJS, crear un interceptor:
/*
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.headers['x-tenant-id'] || request.user?.tenantId;
    const isMasterAdmin = request.user?.role === 'superadmin';

    return new Observable(subscriber => {
      TenantContext.run({ tenantId, isMasterAdmin }, () => {
        next.handle().subscribe({
          next: value => subscriber.next(value),
          error: err => subscriber.error(err),
          complete: () => subscriber.complete(),
        });
      });
    });
  }
}
*/

// ============================================
// TIPOS EXPORTADOS
// ============================================

export type ExtendedPrismaClient = ReturnType<typeof createExtendedPrismaClient>;
