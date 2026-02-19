import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const aggregate = await this.prisma.order.aggregate({
      _count: { id: true },
      _sum: { price: true },
      where: { price: { not: null } },
    });

    const totalRevenue = Number(aggregate._sum.price ?? 0);
    const totalOrders = aggregate._count.id;
    const averageCheck = totalOrders ? totalRevenue / totalOrders : 0;

    return {
      totalRevenue,
      totalOrders,
      averageCheck,
    };
  }

  async revenueByDay(from?: string, to?: string) {
    const startDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = to ? new Date(to) : new Date();

    return this.prisma.$queryRaw<
      { day: Date; revenue: Prisma.Decimal }[]
    >`SELECT date_trunc('day', "createdAt") as day,
             COALESCE(SUM("price"), 0) as revenue
      FROM "Order"
      WHERE "createdAt" >= ${startDate} AND "createdAt" <= ${endDate}
      GROUP BY day
      ORDER BY day ASC`;
  }

  async partsUsage() {
    const grouped = await this.prisma.usedPart.groupBy({
      by: ['partId'],
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: 10,
    });

    const partIds = grouped.map((item) => item.partId);
    const parts = await this.prisma.sparePart.findMany({ where: { id: { in: partIds } } });
    const partMap = new Map(parts.map((part) => [part.id, part]));

    return grouped.map((item) => ({
      partId: item.partId,
      name: partMap.get(item.partId)?.name ?? 'Unknown',
      sku: partMap.get(item.partId)?.sku ?? '-',
      totalUsed: item._sum.quantity ?? 0,
    }));
  }
}
