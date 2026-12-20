import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Alert } from '../alerts/entities/alert.entity.js';
import { Application } from '../applications/application.entity.js';
import { Metric } from '../monitoring/entities/metric.entity.js';
import { Project } from '../projects/project.entity.js';
import { Server } from '../servers/server.entity.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, Server, Application, Alert, Metric]),
    AuthModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
