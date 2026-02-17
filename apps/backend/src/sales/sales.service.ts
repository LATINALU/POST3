import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class SalesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly productsService: ProductsService,
  ) {}

  private generateTicketNumber(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `NP-${dateStr}-${random}`;
  }

  async create(data: {
    userId: string;
    items: Array<{ productId: string; quantity: number; unitPrice: number }>;
    paymentMethod: 'cash' | 'card' | 'qr' | 'transfer';
    customerId?: string;
    discount?: number;
    notes?: string;
  }) {
    const { userId, items, paymentMethod, customerId, discount = 0, notes } = data;

    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const tax = subtotal * 0.16;
    const total = subtotal + tax - discount;

    const sale = await this.prisma.sale.create({
      data: {
        ticketNumber: this.generateTicketNumber(),
        userId,
        customerId,
        subtotal,
        tax,
        discount,
        total,
        paymentMethod: paymentMethod as any,
        notes,
        items: {
          create: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.unitPrice * item.quantity,
          })),
        },
      },
      include: {
        items: { include: { product: true } },
        user: true,
        customer: true,
      },
    });

    for (const item of items) {
      await this.productsService.updateStock(item.productId, item.quantity, 'subtract');
    }

    return sale;
  }

  async findAll(options?: { startDate?: Date; endDate?: Date; userId?: string }) {
    return this.prisma.sale.findMany({
      where: {
        ...(options?.startDate && { createdAt: { gte: options.startDate } }),
        ...(options?.endDate && { createdAt: { lte: options.endDate } }),
        ...(options?.userId && { userId: options.userId }),
      },
      include: {
        items: { include: { product: true } },
        user: true,
        customer: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.sale.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        user: true,
        customer: true,
        ticket: true,
      },
    });
  }

  async findByTicketNumber(ticketNumber: string) {
    return this.prisma.sale.findUnique({
      where: { ticketNumber },
      include: {
        items: { include: { product: true } },
        user: true,
        customer: true,
        ticket: true,
      },
    });
  }

  async getTodaySales(userId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.findAll({ startDate: today, userId });
  }

  async getSalesStats(startDate: Date, endDate: Date) {
    const sales = await this.prisma.sale.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        status: 'completed',
      },
    });

    const totalSales = sales.reduce((sum, sale) => sum + Number(sale.total), 0);
    const totalTransactions = sales.length;
    const averageTicket = totalTransactions > 0 ? totalSales / totalTransactions : 0;

    return {
      totalSales,
      totalTransactions,
      averageTicket,
    };
  }
}
