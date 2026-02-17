import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(businessType?: string) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        ...(businessType && { businessType: businessType as any }),
      },
      include: { category: true },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    return this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
  }

  async findByBarcode(barcode: string) {
    return this.prisma.product.findFirst({
      where: { barcode, isActive: true },
      include: { category: true },
    });
  }

  async findBySku(sku: string) {
    return this.prisma.product.findUnique({
      where: { sku },
      include: { category: true },
    });
  }

  async create(data: any) {
    return this.prisma.product.create({
      data,
      include: { category: true },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });
  }

  async updateStock(id: string, quantity: number, type: 'add' | 'subtract') {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new Error('Producto no encontrado');

    const newStock = type === 'add' 
      ? product.stock + quantity 
      : product.stock - quantity;

    await this.prisma.stockMovement.create({
      data: {
        productId: id,
        quantity,
        type: type === 'add' ? 'entrada' : 'salida',
      },
    });

    return this.prisma.product.update({
      where: { id },
      data: { stock: newStock },
    });
  }

  async getLowStock() {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        stock: { lte: this.prisma.product.fields.minStock as any },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
