import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ChangeOrderStatusDto } from './dto/change-order-status.dto';
import { AddUsedPartDto } from './dto/add-used-part.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async findClients() {
    return this.prisma.client.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            orders: true,
          },
        },
      },
      take: 200,
    });
  }

  async create(dto: CreateOrderDto, changedBy: string) {
    const client = await this.prisma.client.upsert({
      where: { phone: dto.clientPhone },
      update: dto.clientName ? { name: dto.clientName } : {},
      create: {
        phone: dto.clientPhone,
        name: dto.clientName,
      },
    });

    const status = dto.status ?? OrderStatus.ACCEPTED;

    return this.prisma.order.create({
      data: {
        clientId: client.id,
        status,
        description: dto.description,
        toolName: dto.toolName,
        price: dto.price,
        readyDate: dto.readyDate ? new Date(dto.readyDate) : null,
        statusHistory: {
          create: {
            status,
            note: 'Заказ создан',
            changedBy,
          },
        },
      },
      include: {
        client: true,
        statusHistory: true,
        usedParts: { include: { part: true } },
      },
    });
  }

  async findAll() {
    return this.prisma.order.findMany({
      include: {
        client: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        usedParts: { include: { part: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        client: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        usedParts: { include: { part: true } },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async update(id: string, dto: UpdateOrderDto) {
    await this.findOne(id);

    let clientId: string | undefined;
    if (dto.clientPhone) {
      const client = await this.prisma.client.upsert({
        where: { phone: dto.clientPhone },
        update: dto.clientName ? { name: dto.clientName } : {},
        create: {
          phone: dto.clientPhone,
          name: dto.clientName,
        },
      });
      clientId = client.id;
    }

    return this.prisma.order.update({
      where: { id },
      data: {
        ...(clientId ? { clientId } : {}),
        ...(dto.status ? { status: dto.status } : {}),
        ...(dto.description ? { description: dto.description } : {}),
        ...(dto.toolName ? { toolName: dto.toolName } : {}),
        ...(dto.price !== undefined ? { price: dto.price } : {}),
        ...(dto.readyDate !== undefined ? { readyDate: dto.readyDate ? new Date(dto.readyDate) : null } : {}),
      },
      include: {
        client: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.order.delete({ where: { id } });
    return { success: true };
  }

  async changeStatus(orderId: string, dto: ChangeOrderStatusDto, changedBy: string) {
    await this.findOne(orderId);

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: orderId },
        data: { status: dto.status },
      });

      await tx.statusHistory.create({
        data: {
          orderId,
          status: dto.status,
          note: dto.note,
          changedBy,
        },
      });

      return order;
    });
  }

  async addUsedPart(orderId: string, dto: AddUsedPartDto) {
    await this.findOne(orderId);

    return this.prisma.$transaction(async (tx) => {
      const part = await tx.sparePart.findUnique({ where: { id: dto.partId } });
      if (!part) throw new NotFoundException('Part not found');
      if (part.quantity < dto.quantity) {
        throw new BadRequestException('Not enough stock');
      }

      await tx.sparePart.update({
        where: { id: part.id },
        data: {
          quantity: {
            decrement: dto.quantity,
          },
        },
      });

      return tx.usedPart.create({
        data: {
          orderId,
          partId: part.id,
          quantity: dto.quantity,
          priceAtMoment: part.sellPrice,
        },
        include: { part: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async getClientOrders(clientId: string) {
    return this.prisma.order.findMany({
      where: { clientId },
      include: {
        usedParts: { include: { part: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
