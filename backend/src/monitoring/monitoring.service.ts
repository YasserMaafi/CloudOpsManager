import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Server } from '../servers/server.entity.js';
import { Metric } from './entities/metric.entity.js';
import { MetricHistoryQueryDto } from './dto/metric-history-query.dto.js';

@Injectable()
export class MonitoringService {
  constructor(
    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
  ) {}

  async getLatest(serverId: number) {
    await this.ensureServer(serverId);
    const metric = await this.metricRepository.findOne({
      where: { serverId },
      order: { timestamp: 'DESC' },
    });
    if (!metric) {
      throw new NotFoundException('No monitoring measurements found');
    }
    return metric;
  }

  async getHistory(serverId: number, query: MetricHistoryQueryDto) {
    await this.ensureServer(serverId);
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    if (from && to && from > to) {
      throw new BadRequestException('"from" must be earlier than or equal to "to"');
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 100;
    const qb = this.metricRepository
      .createQueryBuilder('metric')
      .where('metric.serverId = :serverId', { serverId });
    if (from) {
      qb.andWhere('metric.timestamp >= :from', { from });
    }
    if (to) {
      qb.andWhere('metric.timestamp <= :to', { to });
    }
    const [data, total] = await qb
      .orderBy('metric.timestamp', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async getSummary(serverId: number) {
    await this.ensureServer(serverId);
    const [current, aggregates] = await Promise.all([
      this.metricRepository.findOne({
        where: { serverId },
        order: { timestamp: 'DESC' },
      }),
      this.metricRepository
        .createQueryBuilder('metric')
        .select('AVG(metric."cpuUsage")', 'averageCpuUsage')
        .addSelect('AVG(metric."ramUsage")', 'averageRamUsage')
        .addSelect('COUNT(metric.id)', 'measurementCount')
        .where('metric.serverId = :serverId', { serverId })
        .getRawOne<{
          averageCpuUsage: string | null;
          averageRamUsage: string | null;
          measurementCount: string;
        }>(),
    ]);

    return {
      serverId,
      currentCpuUsage: current?.cpuUsage ?? null,
      currentRamUsage: current?.ramUsage ?? null,
      isUp: current?.isUp ?? null,
      averageCpuUsage: this.toNumberOrNull(aggregates?.averageCpuUsage),
      averageRamUsage: this.toNumberOrNull(aggregates?.averageRamUsage),
      measurementCount: Number(aggregates?.measurementCount ?? 0),
    };
  }

  async getOverview() {
    const servers = await this.serverRepository.find({
      select: { id: true, name: true, status: true },
      order: { id: 'ASC' },
    });
    const latestMetrics = servers.length
      ? await this.metricRepository
          .createQueryBuilder('metric')
          .leftJoinAndSelect('metric.server', 'server')
          .leftJoinAndSelect('server.project', 'project')
          .distinctOn(['metric.serverId'])
          .orderBy('metric.serverId', 'ASC')
          .addOrderBy('metric.timestamp', 'DESC')
          .getMany()
      : [];
    const availableServers = latestMetrics.filter((metric) => metric.isUp).length;
    const latestByServer = new Map(
      latestMetrics.map((metric) => [metric.serverId, metric]),
    );
    const totals = latestMetrics.reduce(
      (accumulator, metric) => ({
        cpu: accumulator.cpu + metric.cpuUsage,
        ram: accumulator.ram + metric.ramUsage,
      }),
      { cpu: 0, ram: 0 },
    );
    const count = latestMetrics.length;

    return {
      totalMonitoredServers: servers.length,
      availableServers,
      unavailableServers: servers.length - availableServers,
      averageCpuUsage: count ? this.round(totals.cpu / count) : 0,
      averageRamUsage: count ? this.round(totals.ram / count) : 0,
      servers: servers.map((server) => {
        const latest = latestByServer.get(server.id);
        return {
          id: server.id,
          name: latest?.server.name ?? `Server ${server.id}`,
          status: latest?.server.status ?? server.status,
          projectName: latest?.server.project?.name ?? null,
          metric: latest
            ? {
                cpuUsage: latest.cpuUsage,
                ramUsage: latest.ramUsage,
                isUp: latest.isUp,
                timestamp: latest.timestamp,
              }
            : null,
        };
      }),
    };
  }

  private async ensureServer(serverId: number) {
    if (!(await this.serverRepository.exists({ where: { id: serverId } }))) {
      throw new NotFoundException('Server not found');
    }
  }

  private toNumberOrNull(value: string | null | undefined): number | null {
    return value === null || value === undefined ? null : Number(value);
  }

  private round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
