/**
 * Master Admin Service
 * Handles Super Admin operations for tenants, business types, and platform management
 */

import { PrismaClient, MasterRole, TenantUserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

interface CreateBusinessTypeInput {
  name: string;
  code: string;
  description?: string;
  icon?: string;
  color?: string;
  createdBy: string;
}

interface CreateTenantInput {
  name: string;
  legalName?: string;
  businessType: string;
  initialEmail: string;
  phone?: string;
  address?: string;
  createdBy: string;
}

interface TenantCredentials {
  email: string;
  password: string;
  loginUrl: string;
}

export class MasterAdminService {
  /**
   * Verify user is a superadmin
   */
  async verifySuperAdmin(userId: string): Promise<boolean> {
    const masterUser = await prisma.masterUser.findUnique({
      where: { id: userId },
    });
    return masterUser?.role === 'superadmin';
  }

  /**
   * Create a new tenant (business)
   */
  async createTenant(data: CreateTenantInput): Promise<{
    tenant: any;
    credentials: TenantCredentials;
  }> {
    // Verify creator is superadmin
    const isSuperAdmin = await this.verifySuperAdmin(data.createdBy);
    if (!isSuperAdmin) {
      throw new Error('Solo superadmins pueden crear negocios');
    }

    // Generate temporary password
    const tempPassword = this.generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    // Generate unique subdomain
    const subdomain = this.generateSubdomain(data.name);

    // Create tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: data.name,
        subdomain,
        businessType: data.businessType as any,
        phone: data.phone,
        address: data.address,
        email: data.initialEmail,
        settings: JSON.stringify({
          taxRate: 16,
          currency: 'MXN',
          language: 'es',
          timezone: 'America/Mexico_City',
        }),
        features: JSON.stringify({
          pos: true,
          inventory: true,
          reports: true,
          customers: true,
        }),
      },
    });

    // Create owner user
    await prisma.tenantUser.create({
      data: {
        tenantId: tenant.id,
        username: 'admin',
        email: data.initialEmail,
        password: hashedPassword,
        fullName: 'Administrador',
        defaultRole: TenantUserRole.owner,
        requiresPin: false,
      },
    });

    // Create default roles for the tenant
    await this.createDefaultRoles(tenant.id);

    // Create default categories based on business type
    await this.createDefaultCategories(tenant.id, data.businessType);

    // Log audit
    await prisma.loginAudit.create({
      data: {
        userType: 'master',
        masterUserId: data.createdBy,
        tenantId: tenant.id,
        action: 'switch_tenant',
        success: true,
        metadata: JSON.stringify({ action: 'create_tenant', tenantName: data.name }),
      },
    });

    return {
      tenant,
      credentials: {
        email: data.initialEmail,
        password: tempPassword,
        loginUrl: `https://${subdomain}.novapoint.com/login`,
      },
    };
  }

  /**
   * Suspend a tenant
   */
  async suspendTenant(tenantId: string, suspendedBy: string, reason?: string): Promise<void> {
    const isSuperAdmin = await this.verifySuperAdmin(suspendedBy);
    if (!isSuperAdmin) {
      throw new Error('Solo superadmins pueden suspender negocios');
    }

    await prisma.tenant.update({
      where: { id: tenantId },
      data: { isActive: false },
    });

    await prisma.loginAudit.create({
      data: {
        userType: 'master',
        masterUserId: suspendedBy,
        tenantId,
        action: 'permission_change',
        success: true,
        metadata: JSON.stringify({ action: 'suspend_tenant', reason }),
      },
    });
  }

  /**
   * Reactivate a suspended tenant
   */
  async reactivateTenant(tenantId: string, reactivatedBy: string): Promise<void> {
    const isSuperAdmin = await this.verifySuperAdmin(reactivatedBy);
    if (!isSuperAdmin) {
      throw new Error('Solo superadmins pueden reactivar negocios');
    }

    await prisma.tenant.update({
      where: { id: tenantId },
      data: { isActive: true },
    });

    await prisma.loginAudit.create({
      data: {
        userType: 'master',
        masterUserId: reactivatedBy,
        tenantId,
        action: 'permission_change',
        success: true,
        metadata: JSON.stringify({ action: 'reactivate_tenant' }),
      },
    });
  }

  /**
   * Generate new credentials for a tenant
   */
  async generateNewCredentials(
    tenantId: string,
    generatedBy: string
  ): Promise<TenantCredentials> {
    const isSuperAdmin = await this.verifySuperAdmin(generatedBy);
    if (!isSuperAdmin) {
      throw new Error('Solo superadmins pueden generar nuevas credenciales');
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        users: {
          where: { defaultRole: TenantUserRole.owner },
          take: 1,
        },
      },
    });

    if (!tenant || !tenant.users[0]) {
      throw new Error('Tenant o usuario propietario no encontrado');
    }

    const tempPassword = this.generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    await prisma.tenantUser.update({
      where: { id: tenant.users[0].id },
      data: { password: hashedPassword },
    });

    return {
      email: tenant.users[0].email || '',
      password: tempPassword,
      loginUrl: `https://${tenant.subdomain}.novapoint.com/login`,
    };
  }

  /**
   * Get all tenants with stats
   */
  async getAllTenants(filters?: {
    businessType?: string;
    isActive?: boolean;
    search?: string;
  }) {
    const where: any = {};

    if (filters?.businessType) {
      where.businessType = filters.businessType;
    }
    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const tenants = await prisma.tenant.findMany({
      where,
      include: {
        _count: {
          select: {
            users: true,
            products: true,
            sales: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return tenants;
  }

  /**
   * Get platform statistics
   */
  async getPlatformStats() {
    const [
      totalTenants,
      activeTenants,
      totalUsers,
      totalProducts,
      totalSales,
      tenantsByType,
    ] = await Promise.all([
      prisma.tenant.count(),
      prisma.tenant.count({ where: { isActive: true } }),
      prisma.tenantUser.count(),
      prisma.product.count(),
      prisma.sale.count(),
      prisma.tenant.groupBy({
        by: ['businessType'],
        _count: { _all: true },
      }),
    ]);

    return {
      totalTenants,
      activeTenants,
      suspendedTenants: totalTenants - activeTenants,
      totalUsers,
      totalProducts,
      totalSales,
      tenantsByType: tenantsByType.reduce((acc, item) => {
        acc[item.businessType] = item._count._all;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  /**
   * Create default roles for a new tenant
   */
  private async createDefaultRoles(tenantId: string): Promise<void> {
    const defaultRoles = [
      {
        name: 'Propietario',
        description: 'Acceso total al sistema',
        isSystemRole: true,
        permissions: ['*:*'],
        color: '#6366f1',
      },
      {
        name: 'Administrador',
        description: 'Gestión completa del negocio',
        isSystemRole: true,
        permissions: ['inventory:*', 'sales:*', 'customers:*', 'reports:read', 'users:manage'],
        color: '#8b5cf6',
      },
      {
        name: 'Gerente',
        description: 'Supervisión de operaciones',
        isSystemRole: true,
        permissions: ['inventory:manage', 'sales:manage', 'customers:manage', 'reports:read'],
        color: '#0ea5e9',
      },
      {
        name: 'Cajero',
        description: 'Ventas y cobros',
        isSystemRole: true,
        permissions: ['sales:create', 'sales:read', 'inventory:read', 'customers:read'],
        color: '#22c55e',
      },
      {
        name: 'Inventario',
        description: 'Gestión de productos y stock',
        isSystemRole: true,
        permissions: ['inventory:create', 'inventory:read', 'inventory:update', 'products:manage'],
        color: '#f59e0b',
      },
    ];

    for (const role of defaultRoles) {
      await prisma.tenantRole.create({
        data: {
          tenantId,
          name: role.name,
          description: role.description,
          isSystemRole: role.isSystemRole,
          permissions: JSON.stringify(role.permissions),
          color: role.color,
        },
      });
    }
  }

  /**
   * Create default categories based on business type
   */
  private async createDefaultCategories(tenantId: string, businessType: string): Promise<void> {
    const categoryMap: Record<string, Array<{ name: string; icon: string; color: string }>> = {
      restaurant: [
        { name: 'Entradas', icon: '🥗', color: '#48BB78' },
        { name: 'Platos Fuertes', icon: '🍖', color: '#ED8936' },
        { name: 'Bebidas', icon: '🥤', color: '#4299E1' },
        { name: 'Postres', icon: '🍰', color: '#D69E2E' },
        { name: 'Extras', icon: '🍟', color: '#9F7AEA' },
      ],
      pharmacy_otc: [
        { name: 'Medicamentos', icon: '💊', color: '#F56565' },
        { name: 'Cuidado Personal', icon: '🧴', color: '#38B2AC' },
        { name: 'Suplementos', icon: '🧬', color: '#9F7AEA' },
        { name: 'Primeros Auxilios', icon: '🩹', color: '#ED8936' },
      ],
      clothing: [
        { name: 'Ropa Hombre', icon: '👕', color: '#4FD1C5' },
        { name: 'Ropa Mujer', icon: '👚', color: '#ED64A6' },
        { name: 'Calzado', icon: '👟', color: '#805AD5' },
        { name: 'Accesorios', icon: '👜', color: '#ECC94B' },
      ],
      grocery: [
        { name: 'Abarrotes', icon: '🛒', color: '#48BB78' },
        { name: 'Lácteos', icon: '🥛', color: '#4299E1' },
        { name: 'Carnes', icon: '🥩', color: '#F56565' },
        { name: 'Frutas y Verduras', icon: '🍎', color: '#38A169' },
        { name: 'Bebidas', icon: '🧃', color: '#ED8936' },
      ],
      general: [
        { name: 'Productos', icon: '📦', color: '#4299E1' },
        { name: 'Servicios', icon: '🔧', color: '#48BB78' },
      ],
    };

    const categories = categoryMap[businessType] || categoryMap.general;

    for (let i = 0; i < categories.length; i++) {
      await prisma.category.create({
        data: {
          tenantId,
          name: categories[i].name,
          icon: categories[i].icon,
          color: categories[i].color,
          sortOrder: i,
          isActive: true,
        },
      });
    }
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

  /**
   * Generate subdomain from business name
   */
  private generateSubdomain(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 30);
  }
}

export const masterAdminService = new MasterAdminService();
