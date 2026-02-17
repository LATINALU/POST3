/**
 * Inventory Audit Service
 * Tracks all changes to inventory and products
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface TrackInventoryChangeInput {
  tenantId: string;
  productId: string;
  userId: string;
  fieldChanged: string;
  oldValue: string | number;
  newValue: string | number;
  reason?: string;
  reference?: string;
  ipAddress?: string;
  userAgent?: string;
}

interface InventoryHistoryFilters {
  productId?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  fieldChanged?: string;
  reason?: string;
}

interface InventoryHistoryResult {
  history: any[];
  stats: any;
  summary: {
    totalChanges: number;
    byUser: Record<string, number>;
    byField: Record<string, number>;
    byReason: Record<string, number>;
  };
}

export class InventoryAuditService {
  /**
   * Track an inventory change
   */
  async trackInventoryChange(data: TrackInventoryChangeInput): Promise<any> {
    const edit = await prisma.inventoryEdit.create({
      data: {
        tenantId: data.tenantId,
        productId: data.productId,
        userId: data.userId,
        fieldChanged: data.fieldChanged,
        oldValue: String(data.oldValue),
        newValue: String(data.newValue),
        reason: data.reason,
        reference: data.reference,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });

    // Also create a tenant audit log entry
    await prisma.tenantAuditLog.create({
      data: {
        tenantId: data.tenantId,
        action: data.fieldChanged === 'stock' ? 'ADJUSTMENT' : 'UPDATE',
        entityType: 'Product',
        entityId: data.productId,
        userId: data.userId,
        changes: {
          [data.fieldChanged]: [data.oldValue, data.newValue],
        },
        description: `${data.fieldChanged} cambiado de ${data.oldValue} a ${data.newValue}`,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });

    return edit;
  }

  /**
   * Track stock adjustment (convenience method)
   */
  async trackStockAdjustment(
    tenantId: string,
    productId: string,
    userId: string,
    oldStock: number,
    newStock: number,
    reason: string,
    reference?: string
  ): Promise<any> {
    return this.trackInventoryChange({
      tenantId,
      productId,
      userId,
      fieldChanged: 'stock',
      oldValue: oldStock,
      newValue: newStock,
      reason,
      reference,
    });
  }

  /**
   * Track price change
   */
  async trackPriceChange(
    tenantId: string,
    productId: string,
    userId: string,
    oldPrice: number,
    newPrice: number,
    reason?: string
  ): Promise<any> {
    return this.trackInventoryChange({
      tenantId,
      productId,
      userId,
      fieldChanged: 'price',
      oldValue: oldPrice,
      newValue: newPrice,
      reason: reason || 'price_update',
    });
  }

  /**
   * Track cost change
   */
  async trackCostChange(
    tenantId: string,
    productId: string,
    userId: string,
    oldCost: number,
    newCost: number,
    reason?: string
  ): Promise<any> {
    return this.trackInventoryChange({
      tenantId,
      productId,
      userId,
      fieldChanged: 'cost',
      oldValue: oldCost,
      newValue: newCost,
      reason: reason || 'cost_update',
    });
  }

  /**
   * Get inventory history with filters
   */
  async getInventoryHistory(
    tenantId: string,
    filters?: InventoryHistoryFilters,
    pagination?: { page: number; limit: number }
  ): Promise<InventoryHistoryResult> {
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = { tenantId };

    if (filters?.productId) {
      where.productId = filters.productId;
    }
    if (filters?.userId) {
      where.userId = filters.userId;
    }
    if (filters?.fieldChanged) {
      where.fieldChanged = filters.fieldChanged;
    }
    if (filters?.reason) {
      where.reason = filters.reason;
    }
    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const [history, total] = await Promise.all([
      prisma.inventoryEdit.findMany({
        where,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
            },
          },
          user: {
            select: {
              id: true,
              username: true,
              fullName: true,
              defaultRole: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.inventoryEdit.count({ where }),
    ]);

    // Calculate statistics
    const stats = await this.calculateStats(tenantId, filters);

    return {
      history,
      stats: {
        ...stats,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      summary: {
        totalChanges: total,
        byUser: this.groupBy(history, (item: any) => item.user?.fullName || 'Unknown'),
        byField: this.groupBy(history, (item: any) => item.fieldChanged),
        byReason: this.groupBy(history, (item: any) => item.reason || 'unspecified'),
      },
    };
  }

  /**
   * Get product change history
   */
  async getProductHistory(
    tenantId: string,
    productId: string,
    limit: number = 50
  ): Promise<any[]> {
    return prisma.inventoryEdit.findMany({
      where: {
        tenantId,
        productId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get user activity history
   */
  async getUserActivity(
    tenantId: string,
    userId: string,
    limit: number = 50
  ): Promise<any[]> {
    return prisma.inventoryEdit.findMany({
      where: {
        tenantId,
        userId,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get stock movement report
   */
  async getStockMovementReport(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any> {
    const movements = await prisma.inventoryEdit.findMany({
      where: {
        tenantId,
        fieldChanged: 'stock',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
          },
        },
        user: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group by reason
    const byReason = movements.reduce((acc: Record<string, any[]>, mov: any) => {
      const reason = mov.reason || 'unspecified';
      if (!acc[reason]) acc[reason] = [];
      acc[reason].push(mov);
      return acc;
    }, {});

    // Calculate totals
    const totals = {
      increases: 0,
      decreases: 0,
      net: 0,
    };

    movements.forEach((mov: any) => {
      const diff = parseInt(mov.newValue) - parseInt(mov.oldValue);
      if (diff > 0) {
        totals.increases += diff;
      } else {
        totals.decreases += Math.abs(diff);
      }
      totals.net += diff;
    });

    return {
      movements,
      byReason,
      totals,
      period: { startDate, endDate },
      totalMovements: movements.length,
    };
  }

  /**
   * Get price change report
   */
  async getPriceChangeReport(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any> {
    const changes = await prisma.inventoryEdit.findMany({
      where: {
        tenantId,
        fieldChanged: 'price',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            price: true,
          },
        },
        user: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate statistics
    let totalIncrease = 0;
    let totalDecrease = 0;
    let increaseCount = 0;
    let decreaseCount = 0;

    changes.forEach((change: any) => {
      const diff = parseFloat(change.newValue) - parseFloat(change.oldValue);
      if (diff > 0) {
        totalIncrease += diff;
        increaseCount++;
      } else {
        totalDecrease += Math.abs(diff);
        decreaseCount++;
      }
    });

    return {
      changes,
      summary: {
        totalChanges: changes.length,
        priceIncreases: increaseCount,
        priceDecreases: decreaseCount,
        averageIncrease: increaseCount > 0 ? totalIncrease / increaseCount : 0,
        averageDecrease: decreaseCount > 0 ? totalDecrease / decreaseCount : 0,
      },
      period: { startDate, endDate },
    };
  }

  /**
   * Calculate statistics for filters
   */
  private async calculateStats(
    tenantId: string,
    filters?: InventoryHistoryFilters
  ): Promise<any> {
    const where: any = { tenantId };

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters?.startDate) where.createdAt.gte = filters.startDate;
      if (filters?.endDate) where.createdAt.lte = filters.endDate;
    }

    const [byField, byUser, byReason] = await Promise.all([
      prisma.inventoryEdit.groupBy({
        by: ['fieldChanged'],
        where,
        _count: { _all: true },
      }),
      prisma.inventoryEdit.groupBy({
        by: ['userId'],
        where,
        _count: { _all: true },
      }),
      prisma.inventoryEdit.groupBy({
        by: ['reason'],
        where,
        _count: { _all: true },
      }),
    ]);

    return {
      byField: byField.map((f: any) => ({ field: f.fieldChanged, count: f._count._all })),
      byUser: byUser.map((u: any) => ({ userId: u.userId, count: u._count._all })),
      byReason: byReason.map((r: any) => ({ reason: r.reason, count: r._count._all })),
    };
  }

  /**
   * Helper to group array by key
   */
  private groupBy<T>(array: T[], keyFn: (item: T) => string): Record<string, number> {
    return array.reduce((acc: Record<string, number>, item: T) => {
      const key = keyFn(item);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }
}

export const inventoryAuditService = new InventoryAuditService();
