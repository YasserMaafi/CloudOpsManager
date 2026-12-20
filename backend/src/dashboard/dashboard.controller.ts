import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { DashboardService } from './dashboard.service.js';
import { MonitoringRangeDto } from './dto/monitoring-range.dto.js';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  getOverview() {
    return this.dashboardService.getOverview();
  }

  @Get('monitoring')
  getMonitoring(@Query() query: MonitoringRangeDto) {
    return this.dashboardService.getMonitoring(query.range ?? '24h');
  }

  @Get('activity')
  getActivity() {
    return this.dashboardService.getActivity();
  }
}
