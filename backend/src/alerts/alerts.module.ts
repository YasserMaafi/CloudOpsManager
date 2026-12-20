import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Metric } from '../monitoring/entities/metric.entity.js';
import { Server } from '../servers/server.entity.js';
import { AlertEvaluationService } from './alert-evaluation.service.js';
import { AlertRulesController } from './alert-rules.controller.js';
import { AlertRulesService } from './alert-rules.service.js';
import { AlertsController } from './alerts.controller.js';
import { AlertsService } from './alerts.service.js';
import { Alert } from './entities/alert.entity.js';
import { AlertRule } from './entities/alert-rule.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alert, AlertRule, Metric, Server]),
    AuthModule,
  ],
  controllers: [AlertRulesController, AlertsController],
  providers: [AlertEvaluationService, AlertRulesService, AlertsService],
  exports: [AlertEvaluationService],
})
export class AlertsModule {}
