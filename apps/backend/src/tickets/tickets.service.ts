import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(saleId: string) {
    return this.prisma.ticket.create({
      data: {
        saleId,
        qrCode: `novapoint://ticket/${saleId}`,
      },
      include: {
        sale: {
          include: {
            items: { include: { product: true } },
            user: true,
            customer: true,
          },
        },
      },
    });
  }

  async findBySaleId(saleId: string) {
    return this.prisma.ticket.findUnique({
      where: { saleId },
      include: {
        sale: {
          include: {
            items: { include: { product: true } },
            user: true,
            customer: true,
          },
        },
      },
    });
  }

  async markEmailSent(id: string) {
    return this.prisma.ticket.update({
      where: { id },
      data: { emailSent: true },
    });
  }
}
