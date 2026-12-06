import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Server } from '../servers/server.entity.js';
import { ServerStatus } from '../servers/server-status.enum.js';
import { AlertEvaluationService } from '../alerts/alert-evaluation.service.js';
import { Metric } from './entities/metric.entity.js';

const SIMULATOR_INTERVAL = 'monitoring-simulator';

@Injectable()
export class MonitoringSimulatorService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(MonitoringSimulatorService.name);
  private running = false;
  private lastRetentionCleanup = 0;
  private interval: NodeJS.Timeout | undefined;
  private readonly retentionDays: number;
  private readonly intervalSeconds: number;

  constructor(
    configService: ConfigService,
    private readonly schedulerRegistry: SchedulerRegistry,
    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
    private readonly alertEvaluationService: AlertEvaluationService,
  ) {
    const intervalSeconds = configService.getOrThrow<number>(
      'monitoring.intervalSeconds',
    );
    this.intervalSeconds = intervalSeconds;
    this.retentionDays = configService.getOrThrow<number>(
      'monitoring.retentionDays',
    );
  }

  onModuleInit() {
    this.interval = setInterval(
      () => void this.generateMeasurements(),
      this.intervalSeconds * 1000,
    );
    this.schedulerRegistry.addInterval(SIMULATOR_INTERVAL, this.interval);
    this.logger.log(
      `Monitoring simulator started; interval ${this.intervalSeconds} seconds`,
    );
  }

  onModuleDestroy() {
    if (this.schedulerRegistry.doesExist('interval', SIMULATOR_INTERVAL)) {
      this.schedulerRegistry.deleteInterval(SIMULATOR_INTERVAL);
    }
  }

  private async generateMeasurements(): Promise<void> {
    if (this.running) {
      return;
    }

    this.running = true;
    try {
      const servers = await this.serverRepository.find({
        order: { id: 'ASC' },
      });
      if (servers.length === 0) {
        await this.cleanupExpiredMetrics();
        return;
      }

      const latestMetrics = await this.metricRepository
        .createQueryBuilder('metric')
        .distinctOn(['metric.serverId'])
        .orderBy('metric.serverId', 'ASC')
        .addOrderBy('metric.timestamp', 'DESC')
        .getMany();
      const previousByServer = new Map(
        latestMetrics.map((metric) => [metric.serverId, metric]),
      );
      const measurements = servers.map((server) =>
        this.createMeasurement(server, previousByServer.get(server.id)),
      );
      const savedMeasurements = await this.metricRepository.save(measurements);
      for (const measurement of savedMeasurements) {
        await this.alertEvaluationService.evaluate(measurement);
      }
      await this.cleanupExpiredMetrics();
    } catch (error) {
      const message =
        error instanceof Error ? error.stack ?? error.message : String(error);
      this.logger.error('Monitoring measurement generation failed', message);
    } finally {
      this.running = false;
    }
  }

  private createMeasurement(server: Server, previous?: Metric): Metric {
    const isUp =
      server.status !== ServerStatus.STOPPED &&
      server.status !== ServerStatus.ERROR;
    const cpuUsage = isUp
      ? this.fluctuate(previous?.cpuUsage ?? 35 + (server.id % 30), 8)
      : 0;
    const ramUsage = isUp
      ? this.fluctuate(previous?.ramUsage ?? 40 + (server.id % 25), 3)
      : 0;

    return this.metricRepository.create({
      serverId: server.id,
      cpuUsage,
      ramUsage,
      isUp,
    });
  }

  private fluctuate(previous: number, maximumDrift: number): number {
    const drift = (Math.random() * 2 - 1) * maximumDrift;
    return Math.max(0, Math.min(100, Math.round((previous + drift) * 100) / 100));
  }

  private async cleanupExpiredMetrics(): Promise<void> {
    const now = Date.now();
    if (now - this.lastRetentionCleanup < 24 * 60 * 60 * 1000) {
      return;
    }

    const cutoff = new Date(
      now - this.retentionDays * 24 * 60 * 60 * 1000,
    );
    await this.metricRepository
      .createQueryBuilder()
      .delete()
      .from(Metric)
      .where('"timestamp" < :cutoff', { cutoff })
      .execute();
    this.lastRetentionCleanup = now;
  }
}
