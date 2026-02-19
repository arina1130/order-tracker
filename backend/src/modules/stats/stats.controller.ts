import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { AdminJwtAuthGuard } from '../../common/guards/admin-jwt-auth.guard';

@Controller('stats')
@UseGuards(AdminJwtAuthGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('summary')
  summary() {
    return this.statsService.summary();
  }

  @Get('revenue')
  revenue(@Query('from') from?: string, @Query('to') to?: string) {
    return this.statsService.revenueByDay(from, to);
  }

  @Get('parts-usage')
  partsUsage() {
    return this.statsService.partsUsage();
  }
}
