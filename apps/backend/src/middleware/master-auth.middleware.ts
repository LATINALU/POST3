/**
 * Master Auth Middleware
 * Protects super admin routes and verifies master user permissions
 */

import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface MasterTokenPayload {
  id: string;
  email: string;
  role: string;
  type: 'master';
}

declare global {
  namespace Express {
    interface Request {
      masterUser?: MasterTokenPayload;
    }
  }
}

/**
 * Middleware to verify master user authentication
 */
export async function masterAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Token de autenticación requerido' });
      return;
    }

    const token = authHeader.replace('Bearer ', '');

    const decoded = jwt.verify(
      token,
      process.env.MASTER_JWT_SECRET || process.env.JWT_SECRET || 'master-secret'
    ) as MasterTokenPayload;

    if (decoded.type !== 'master') {
      res.status(403).json({ error: 'Token inválido para esta ruta' });
      return;
    }

    // Verify user still exists and is active
    const masterUser = await prisma.masterUser.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!masterUser || !masterUser.isActive) {
      res.status(401).json({ error: 'Usuario no encontrado o inactivo' });
      return;
    }

    req.masterUser = {
      id: masterUser.id,
      email: masterUser.email,
      role: masterUser.role,
      type: 'master',
    };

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
 * Middleware to require superadmin role
 */
export function requireSuperAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.masterUser) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }

  if (req.masterUser.role !== 'superadmin') {
    res.status(403).json({ error: 'Se requiere rol de superadmin' });
    return;
  }

  next();
}

/**
 * Middleware to require admin or superadmin role
 */
export function requireMasterAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.masterUser) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }

  if (!['superadmin', 'admin'].includes(req.masterUser.role)) {
    res.status(403).json({ error: 'Se requiere rol de administrador' });
    return;
  }

  next();
}

/**
 * Generate master JWT token
 */
export function generateMasterToken(user: {
  id: string;
  email: string;
  role: string;
}): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      type: 'master',
    },
    process.env.MASTER_JWT_SECRET || process.env.JWT_SECRET || 'master-secret',
    { expiresIn: '8h' }
  );
}
