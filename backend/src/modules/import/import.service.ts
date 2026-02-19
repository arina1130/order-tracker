import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { parse } from 'csv-parse/sync';
import { PrismaService } from '../../prisma/prisma.service';

interface CsvOrder {
  clientPhone: string;
  clientName?: string;
  toolName: string;
  description: string;
  status?: string;
  price?: string;
  createdAt?: string;
}

@Injectable()
export class ImportService {
  constructor(private readonly prisma: PrismaService) {}

  async importOrders(fileBuffer: Buffer) {
    const records = parse(fileBuffer, {
      columns: true,
      trim: true,
      skip_empty_lines: true,
    }) as CsvOrder[];

    if (!records.length) {
      throw new BadRequestException('CSV has no records');
    }

    const results = {
      imported: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const [index, row] of records.entries()) {
      try {
        if (!row.clientPhone || !row.toolName || !row.description) {
          throw new Error('Required fields missing');
        }

        const parsedStatus =
          row.status && Object.values(OrderStatus).includes(row.status as OrderStatus)
            ? (row.status as OrderStatus)
            : OrderStatus.ACCEPTED;

        const client = await this.prisma.client.upsert({
          where: { phone: row.clientPhone },
          update: row.clientName ? { name: row.clientName } : {},
          create: {
            phone: row.clientPhone,
            name: row.clientName,
          },
        });

        const duplicate = await this.prisma.order.findFirst({
          where: {
            clientId: client.id,
            toolName: row.toolName,
            description: row.description,
          },
        });

        if (duplicate) {
          results.skipped += 1;
          continue;
        }

        await this.prisma.order.create({
          data: {
            clientId: client.id,
            toolName: row.toolName,
            description: row.description,
            status: parsedStatus,
            price: row.price ? Number(row.price) : undefined,
            createdAt: row.createdAt ? new Date(row.createdAt) : undefined,
          },
        });

        results.imported += 1;
      } catch (error) {
        results.errors.push(`Row ${index + 1}: ${(error as Error).message}`);
      }
    }

    return results;
  }
}
