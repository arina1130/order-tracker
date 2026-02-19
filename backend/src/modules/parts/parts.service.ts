import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePartDto } from './dto/create-part.dto';
import { UpdatePartDto } from './dto/update-part.dto';

@Injectable()
export class PartsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePartDto) {
    return this.prisma.sparePart.create({
      data: {
        ...dto,
      },
    });
  }

  async findAll() {
    const parts = await this.prisma.sparePart.findMany({ orderBy: { createdAt: 'desc' } });
    return parts.map((part) => ({
      ...part,
      lowStock: part.quantity < part.minQuantity,
    }));
  }

  async findOne(id: string) {
    const part = await this.prisma.sparePart.findUnique({ where: { id } });
    if (!part) throw new NotFoundException('Part not found');
    return { ...part, lowStock: part.quantity < part.minQuantity };
  }

  async update(id: string, dto: UpdatePartDto) {
    await this.findOne(id);
    return this.prisma.sparePart.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.sparePart.delete({ where: { id } });
    return { success: true };
  }
}
