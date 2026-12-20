import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { AlertsModule } from '../alerts/alerts.module.js';
import { Server } from '../servers/server.entity.js';
import { Metric } from './entities/metric.entity.js';
import { MonitoringController } from './monitoring.controller.js';
import { MonitoringService } from './monitoring.service.js';
import { MonitoringSimulatorService } from './monitoring-simulator.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Metric, Server]), AuthModule, AlertsModule],
  controllers: [MonitoringController],
  providers: [MonitoringService, MonitoringSimulatorService],
})
export class MonitoringModule {}
