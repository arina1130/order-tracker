import {
  Controller,
  Get,
  Header,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ExportService } from './export.service';
import { AdminJwtAuthGuard } from '../../common/guards/admin-jwt-auth.guard';

@Controller('export')
@UseGuards(AdminJwtAuthGuard)
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('orders')
  async exportOrders(
    @Query('from') from: string | undefined,
    @Query('to') to: string | undefined,
    @Query('format') format: 'csv' | 'excel' = 'csv',
    @Res({ passthrough: true }) res: Response,
  ) {
    if (format === 'excel') {
      const buffer = await this.exportService.exportExcel(from, to);
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="orders.xlsx"',
      );
      return new StreamableFile(Buffer.from(buffer), {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
    }

    const buffer = await this.exportService.exportCsv(from, to);
    res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
    return new StreamableFile(buffer, { type: 'text/csv' });
  }
}
