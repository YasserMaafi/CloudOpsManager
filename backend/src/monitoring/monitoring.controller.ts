import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { MetricHistoryQueryDto } from './dto/metric-history-query.dto.js';
import { MonitoringService } from './monitoring.service.js';

@Controller('monitoring')
@UseGuards(JwtAuthGuard)
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get('overview')
  getOverview() {
    return this.monitoringService.getOverview();
  }

  @Get('servers/:serverId/latest')
  getLatest(@Param('serverId', ParseIntPipe) serverId: number) {
    return this.monitoringService.getLatest(serverId);
  }

  @Get('servers/:serverId/history')
  getHistory(
    @Param('serverId', ParseIntPipe) serverId: number,
    @Query() query: MetricHistoryQueryDto,
  ) {
    return this.monitoringService.getHistory(serverId, query);
  }

  @Get('servers/:serverId/summary')
  getSummary(@Param('serverId', ParseIntPipe) serverId: number) {
    return this.monitoringService.getSummary(serverId);
  }
}
