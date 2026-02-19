import { Injectable, StreamableFile } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ExportService {
  constructor(private readonly prisma: PrismaService) {}

  private async getOrders(from?: string, to?: string) {
    return this.prisma.order.findMany({
      where: {
        createdAt: {
          gte: from ? new Date(from) : undefined,
          lte: to ? new Date(to) : undefined,
        },
      },
      include: {
        client: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async exportCsv(from?: string, to?: string) {
    const orders = await this.getOrders(from, to);
    const rows = [
      'id,clientPhone,clientName,status,toolName,description,price,createdAt',
      ...orders.map((order) => {
        const values = [
          order.id,
          order.client.phone,
          order.client.name ?? '',
          order.status,
          order.toolName,
          order.description.replaceAll(',', ' '),
          order.price?.toString() ?? '',
          order.createdAt.toISOString(),
        ];
        return values.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',');
      }),
    ];

    return Buffer.from(rows.join('\n'), 'utf8');
  }

  async exportExcel(from?: string, to?: string) {
    const orders = await this.getOrders(from, to);
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Orders');

    sheet.columns = [
      { header: 'ID', key: 'id', width: 38 },
      { header: 'Client Phone', key: 'phone', width: 18 },
      { header: 'Client Name', key: 'name', width: 20 },
      { header: 'Status', key: 'status', width: 16 },
      { header: 'Tool', key: 'toolName', width: 24 },
      { header: 'Description', key: 'description', width: 40 },
      { header: 'Price', key: 'price', width: 12 },
      { header: 'Created At', key: 'createdAt', width: 24 },
    ];

    for (const order of orders) {
      sheet.addRow({
        id: order.id,
        phone: order.client.phone,
        name: order.client.name,
        status: order.status,
        toolName: order.toolName,
        description: order.description,
        price: order.price ? Number(order.price) : null,
        createdAt: order.createdAt.toISOString(),
      });
    }

    return workbook.xlsx.writeBuffer();
  }
}
