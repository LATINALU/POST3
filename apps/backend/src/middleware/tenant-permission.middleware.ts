/**
 * Tenant Permission Middleware
 * Handles tenant-level authentication and permission checks
 */

import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import {
  hasPermission,
  getPermissionsForRole,
  PermissionScope,
  PermissionAction,
  Permission,
} from '../lib/permissions/permission-system';

const prisma = new PrismaClient();

interface TenantTokenPayload {
  id: string;
  tenantId: string;
  username: string;
  role: string;
  type: 'tenant';
}

declare global {
  namespace Express {
    interface Request {
      tenantUser?: TenantTokenPayload & { permissions: Permission[] };
      tenantId?: string;
    }
  }
}

/**
 * Middleware to verify tenant user authentication
 */
export async function tenantAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const tenantIdHeader = req.headers['x-tenant-id'] as string;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Token de autenticación requerido' });
      return;
    }

    const token = authHeader.replace('Bearer ', '');

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'tenant-secret'
    ) as TenantTokenPayload;

    if (decoded.type !== 'tenant') {
      res.status(403).json({ error: 'Token inválido para esta ruta' });
      return;
    }

    // Verify tenant ID matches
    const tenantId = tenantIdHeader || decoded.tenantId;
    if (decoded.tenantId !== tenantId) {
      res.status(403).json({ error: 'Acceso denegado a este tenant' });
      return;
    }

    // Verify user still exists and is active
    const tenantUser = await prisma.tenantUser.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        tenantId: true,
        username: true,
        defaultRole: true,
        isActive: true,
        tenant: {
          select: {
            isActive: true,
          },
        },
      },
    });

    if (!tenantUser || !tenantUser.isActive) {
      res.status(401).json({ error: 'Usuario no encontrado o inactivo' });
      return;
    }

    if (!tenantUser.tenant.isActive) {
      res.status(403).json({ error: 'El negocio está suspendido' });
      return;
    }

    // Get user permissions
    const permissions = getPermissionsForRole(tenantUser.defaultRole);

    req.tenantUser = {
      id: tenantUser.id,
      tenantId: tenantUser.tenantId,
      username: tenantUser.username,
      role: tenantUser.defaultRole,
      type: 'tenant',
      permissions,
    };
    req.tenantId = tenantUser.tenantId;

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ error: 'Token expirado' });
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: 'Token inválido' });
      return;
    }
    res.status(500).json({ error: 'Error de autenticación' });
  }
}

/**
 * Factory to create permission check middleware
 */
export function requirePermission(scope: PermissionScope, action: PermissionAction) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.tenantUser) {
      res.status(401).json({ error: 'No autenticado' });
      return;
    }

    if (!hasPermission(req.tenantUser.permissions, scope, action)) {
      res.status(403).json({
        error: 'Permisos insuficientes',
        required: `${scope}:${action}`,
      });
      return;
    }

    next();
  };
}

/**
 * Check multiple permissions (any of them)
 */
export function requireAnyPermission(permissions: Array<{ scope: PermissionScope; action: PermissionAction }>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.tenantUser) {
      res.status(401).json({ error: 'No autenticado' });
      return;
    }

    const hasAny = permissions.some(({ scope, action }) =>
      hasPermission(req.tenantUser!.permissions, scope, action)
    );

    if (!hasAny) {
      res.status(403).json({
        error: 'Permisos insuficientes',
        required: permissions.map(p => `${p.scope}:${p.action}`),
      });
      return;
    }

    next();
  };
}

/**
 * Check multiple permissions (all required)
 */
export function requireAllPermissions(permissions: Array<{ scope: PermissionScope; action: PermissionAction }>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.tenantUser) {
      res.status(401).json({ error: 'No autenticado' });
      return;
    }

    const missingPermissions = permissions.filter(
      ({ scope, action }) => !hasPermission(req.tenantUser!.permissions, scope, action)
    );

    if (missingPermissions.length > 0) {
      res.status(403).json({
        error: 'Permisos insuficientes',
        missing: missingPermissions.map(p => `${p.scope}:${p.action}`),
      });
      return;
    }

    next();
  };
}

/**
 * Require specific roles
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.tenantUser) {
      res.status(401).json({ error: 'No autenticado' });
      return;
    }

    if (!roles.includes(req.tenantUser.role)) {
      res.status(403).json({
        error: 'Rol no autorizado',
        required: roles,
        current: req.tenantUser.role,
      });
      return;
    }

    next();
  };
}

/**
 * Generate tenant JWT token
 */
export function generateTenantToken(user: {
  id: string;
  tenantId: string;
  username: string;
  role: string;
}): string {
  return jwt.sign(
    {
      id: user.id,
      tenantId: user.tenantId,
      username: user.username,
      role: user.role,
      type: 'tenant',
    },
    process.env.JWT_SECRET || 'tenant-secret',
    { expiresIn: '12h' }
  );
}

/**
 * Verify PIN code for quick auth
 */
export async function verifyPinCode(
  tenantId: string,
  username: string,
  pinCode: string
): Promise<{ valid: boolean; user?: any }> {
  const bcrypt = await import('bcryptjs');

  const user = await prisma.tenantUser.findUnique({
    where: {
      tenantId_username: { tenantId, username },
    },
    select: {
      id: true,
      tenantId: true,
      username: true,
      defaultRole: true,
      pinCode: true,
      isActive: true,
      requiresPin: true,
    },
  });

  if (!user || !user.isActive || !user.requiresPin || !user.pinCode) {
    return { valid: false };
  }

  const isValid = await bcrypt.compare(pinCode, user.pinCode);

  if (!isValid) {
    return { valid: false };
  }

  return {
    valid: true,
    user: {
      id: user.id,
      tenantId: user.tenantId,
      username: user.username,
      role: user.defaultRole,
    },
  };
}
