/**
 * Tenant Permission Service
 * Handles user management and permissions within a tenant
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import {
  hasPermission,
  getPermissionsForRole,
  mergePermissions,
  isHigherRole,
  canManageUsers,
  PermissionScope,
  PermissionAction,
  Permission,
} from '../lib/permissions/permission-system';

const prisma = new PrismaClient();

type TenantUserRole = 'owner' | 'admin' | 'manager' | 'supervisor' | 'cashier' | 'inventory' | 'waiter' | 'readonly';

interface CreateUserInput {
  username: string;
  email?: string;
  phone?: string;
  fullName: string;
  role: TenantUserRole;
  customPermissions?: string[];
  createdBy: string;
}

interface UpdateUserPermissionsInput {
  role?: TenantUserRole;
  customPermissions?: string[];
  updatedBy: string;
}

export class TenantPermissionService {
  /**
   * Create a new user in a tenant
   */
  async createUser(
    tenantId: string,
    data: CreateUserInput
  ): Promise<{ user: any; temporaryPin: string | null }> {
    // Get tenant and verify user limit
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        users: true,
      },
    });

    if (!tenant) {
      throw new Error('Tenant no encontrado');
    }

    // Check user limit (default 50 users)
    const maxUsers = 50;
    if (tenant.users.length >= maxUsers) {
      throw new Error(`Límite de ${maxUsers} usuarios alcanzado`);
    }

    // Verify creator permissions
    const creator = await prisma.tenantUser.findUnique({
      where: { id: data.createdBy },
    });

    if (!creator || creator.tenantId !== tenantId) {
      throw new Error('Usuario creador no encontrado en este tenant');
    }

    if (!canManageUsers(creator.defaultRole)) {
      throw new Error('No tienes permiso para crear usuarios');
    }

    // Verify role hierarchy
    if (isHigherRole(data.role, creator.defaultRole)) {
      throw new Error('No puedes asignar un rol superior al tuyo');
    }

    // Check if username already exists
    const existingUser = await prisma.tenantUser.findUnique({
      where: {
        tenantId_username: {
          tenantId,
          username: data.username,
        },
      },
    });

    if (existingUser) {
      throw new Error('El nombre de usuario ya existe');
    }

    // Generate PIN for certain roles
    const requiresPin = ['cashier', 'waiter', 'inventory'].includes(data.role);
    const pinCode = requiresPin ? this.generatePin() : null;

    // Generate temporary password
    const tempPassword = this.generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    // Create user
    const user = await prisma.tenantUser.create({
      data: {
        tenantId,
        username: data.username,
        email: data.email,
        password: hashedPassword,
        pinCode: pinCode ? await bcrypt.hash(pinCode, 10) : null,
        fullName: data.fullName,
        defaultRole: data.role as any,
        requiresPin,
      },
    });

    // Create audit log
    await prisma.tenantAuditLog.create({
      data: {
        tenantId,
        action: 'CREATE',
        entityType: 'User',
        entityId: user.id,
        userId: data.createdBy,
        newData: {
          username: user.username,
          fullName: user.fullName,
          role: user.defaultRole,
        },
        description: `Usuario ${user.fullName} creado por ${creator.fullName}`,
      },
    });

    return {
      user: {
        ...user,
        temporaryPassword: tempPassword,
      },
      temporaryPin: pinCode,
    };
  }

  /**
   * Update user permissions
   */
  async updateUserPermissions(
    tenantId: string,
    userId: string,
    data: UpdateUserPermissionsInput
  ): Promise<any> {
    // Verify updater permissions
    const updater = await prisma.tenantUser.findUnique({
      where: { id: data.updatedBy },
    });

    if (!updater || updater.tenantId !== tenantId) {
      throw new Error('Usuario actualizador no encontrado');
    }

    if (!canManageUsers(updater.defaultRole)) {
      throw new Error('No tienes permiso para modificar usuarios');
    }

    // Get target user
    const targetUser = await prisma.tenantUser.findUnique({
      where: { id: userId },
    });

    if (!targetUser || targetUser.tenantId !== tenantId) {
      throw new Error('Usuario objetivo no encontrado');
    }

    // Check hierarchy
    if (isHigherRole(targetUser.defaultRole, updater.defaultRole)) {
      throw new Error('No puedes modificar un usuario con rol superior');
    }

    // Check new role hierarchy
    if (data.role && isHigherRole(data.role, updater.defaultRole)) {
      throw new Error('No puedes asignar un rol superior al tuyo');
    }

    const oldData = {
      role: targetUser.defaultRole,
    };

    // Update user
    const updatedUser = await prisma.tenantUser.update({
      where: { id: userId },
      data: {
        defaultRole: data.role as any,
      },
    });

    // Create audit log
    await prisma.tenantAuditLog.create({
      data: {
        tenantId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: userId,
        userId: data.updatedBy,
        oldData,
        newData: {
          role: updatedUser.defaultRole,
        },
        changes: {
          role: [oldData.role, updatedUser.defaultRole],
        },
        description: `Permisos de ${targetUser.fullName} actualizados`,
      },
    });

    return updatedUser;
  }

  /**
   * Deactivate a user
   */
  async deactivateUser(
    tenantId: string,
    userId: string,
    deactivatedBy: string
  ): Promise<void> {
    const deactivator = await prisma.tenantUser.findUnique({
      where: { id: deactivatedBy },
    });

    if (!deactivator || deactivator.tenantId !== tenantId) {
      throw new Error('Usuario no autorizado');
    }

    if (!canManageUsers(deactivator.defaultRole)) {
      throw new Error('No tienes permiso para desactivar usuarios');
    }

    const targetUser = await prisma.tenantUser.findUnique({
      where: { id: userId },
    });

    if (!targetUser || targetUser.tenantId !== tenantId) {
      throw new Error('Usuario no encontrado');
    }

    if (targetUser.defaultRole === 'owner') {
      throw new Error('No puedes desactivar al propietario');
    }

    if (isHigherRole(targetUser.defaultRole, deactivator.defaultRole)) {
      throw new Error('No puedes desactivar un usuario con rol superior');
    }

    await prisma.tenantUser.update({
      where: { id: userId },
      data: { isActive: false },
    });

    await prisma.tenantAuditLog.create({
      data: {
        tenantId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: userId,
        userId: deactivatedBy,
        changes: { isActive: [true, false] },
        description: `Usuario ${targetUser.fullName} desactivado`,
      },
    });
  }

  /**
   * Reactivate a user
   */
  async reactivateUser(
    tenantId: string,
    userId: string,
    reactivatedBy: string
  ): Promise<void> {
    const reactivator = await prisma.tenantUser.findUnique({
      where: { id: reactivatedBy },
    });

    if (!reactivator || reactivator.tenantId !== tenantId) {
      throw new Error('Usuario no autorizado');
    }

    if (!canManageUsers(reactivator.defaultRole)) {
      throw new Error('No tienes permiso para reactivar usuarios');
    }

    await prisma.tenantUser.update({
      where: { id: userId },
      data: { isActive: true },
    });

    const targetUser = await prisma.tenantUser.findUnique({
      where: { id: userId },
    });

    await prisma.tenantAuditLog.create({
      data: {
        tenantId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: userId,
        userId: reactivatedBy,
        changes: { isActive: [false, true] },
        description: `Usuario ${targetUser?.fullName} reactivado`,
      },
    });
  }

  /**
   * Reset user password
   */
  async resetUserPassword(
    tenantId: string,
    userId: string,
    resetBy: string
  ): Promise<string> {
    const resetter = await prisma.tenantUser.findUnique({
      where: { id: resetBy },
    });

    if (!resetter || resetter.tenantId !== tenantId) {
      throw new Error('Usuario no autorizado');
    }

    if (!canManageUsers(resetter.defaultRole)) {
      throw new Error('No tienes permiso para resetear contraseñas');
    }

    const tempPassword = this.generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    await prisma.tenantUser.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    await prisma.tenantAuditLog.create({
      data: {
        tenantId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: userId,
        userId: resetBy,
        description: 'Contraseña reseteada',
      },
    });

    return tempPassword;
  }

  /**
   * Reset user PIN
   */
  async resetUserPin(
    tenantId: string,
    userId: string,
    resetBy: string
  ): Promise<string> {
    const resetter = await prisma.tenantUser.findUnique({
      where: { id: resetBy },
    });

    if (!resetter || resetter.tenantId !== tenantId) {
      throw new Error('Usuario no autorizado');
    }

    if (!canManageUsers(resetter.defaultRole)) {
      throw new Error('No tienes permiso para resetear PINs');
    }

    const newPin = this.generatePin();
    const hashedPin = await bcrypt.hash(newPin, 10);

    await prisma.tenantUser.update({
      where: { id: userId },
      data: { pinCode: hashedPin },
    });

    await prisma.tenantAuditLog.create({
      data: {
        tenantId,
        action: 'UPDATE',
        entityType: 'User',
        entityId: userId,
        userId: resetBy,
        description: 'PIN reseteado',
      },
    });

    return newPin;
  }

  /**
   * Get all users for a tenant
   */
  async getTenantUsers(tenantId: string, filters?: {
    role?: string;
    isActive?: boolean;
    search?: string;
  }) {
    const where: any = { tenantId };

    if (filters?.role) {
      where.defaultRole = filters.role;
    }
    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }
    if (filters?.search) {
      where.OR = [
        { username: { contains: filters.search, mode: 'insensitive' } },
        { fullName: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const users = await prisma.tenantUser.findMany({
      where,
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        defaultRole: true,
        requiresPin: true,
        lastLogin: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return users;
  }

  /**
   * Check if user has permission
   */
  async checkUserPermission(
    userId: string,
    scope: PermissionScope,
    action: PermissionAction
  ): Promise<boolean> {
    const user = await prisma.tenantUser.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      return false;
    }

    const permissions = getPermissionsForRole(user.defaultRole);
    return hasPermission(permissions, scope, action);
  }

  /**
   * Generate 4-digit PIN
   */
  private generatePin(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  /**
   * Generate temporary password
   */
  private generateTempPassword(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}

export const tenantPermissionService = new TenantPermissionService();
