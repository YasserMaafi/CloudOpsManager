import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, QueryFailedError, Repository } from 'typeorm';
import { Metric } from '../monitoring/entities/metric.entity.js';
import { AlertMetricType } from './alert-metric-type.enum.js';
import { AlertStatus } from './alert-status.enum.js';
import { Alert } from './entities/alert.entity.js';
import { AlertRule } from './entities/alert-rule.entity.js';

@Injectable()
export class AlertEvaluationService {
  private readonly logger = new Logger(AlertEvaluationService.name);

  constructor(
    @InjectRepository(AlertRule)
    private readonly alertRuleRepository: Repository<AlertRule>,
    @InjectRepository(Alert)
    private readonly alertRepository: Repository<Alert>,
  ) {}

  async evaluate(metric: Metric): Promise<void> {
    if (!metric.isUp) {
      return;
    }

    let rules: AlertRule[];
    try {
      rules = await this.alertRuleRepository.find({
        where: { serverId: metric.serverId, enabled: true },
        relations: { server: true },
      });
    } catch (error) {
      this.logError(`Unable to load rules for server ${metric.serverId}`, error);
      return;
    }

    for (const rule of rules) {
      if (!rule.enabled) {
        continue;
      }
      try {
        await this.evaluateRule(rule, metric);
      } catch (error) {
        this.logError(
          `Unable to evaluate alert rule ${rule.id} for metric ${metric.id}`,
          error,
        );
      }
    }
  }

  private async evaluateRule(rule: AlertRule, metric: Metric): Promise<void> {
    const triggeredValue =
      rule.metricType === AlertMetricType.CPU
        ? metric.cpuUsage
        : metric.ramUsage;
    if (triggeredValue <= rule.threshold) {
      return;
    }

    const activeAlert = await this.alertRepository.findOne({
      where: {
        serverId: metric.serverId,
        alertRuleId: rule.id,
        status: In([AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED]),
      },
    });
    if (activeAlert) {
      return;
    }

    const alert = this.alertRepository.create({
      message: `${rule.metricType} usage exceeded ${rule.threshold}% on ${rule.server.name}`,
      alertRuleName: rule.name,
      severity: rule.severity,
      status: AlertStatus.ACTIVE,
      triggeredValue,
      threshold: rule.threshold,
      serverId: metric.serverId,
      alertRuleId: rule.id,
      metricId: metric.id,
    });
    try {
      await this.alertRepository.save(alert);
    } catch (error) {
      if (this.isDuplicateOpenAlert(error)) {
        this.logger.debug(
          `An unresolved alert already exists for rule ${rule.id} on server ${metric.serverId}`,
        );
        return;
      }
      throw error;
    }
  }

  private isDuplicateOpenAlert(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) {
      return false;
    }
    return (
      (error.driverError as { code?: string }).code === '23505'
    );
  }

  private logError(context: string, error: unknown): void {
    const message =
      error instanceof Error ? error.stack ?? error.message : String(error);
    this.logger.error(context, message);
  }
}
