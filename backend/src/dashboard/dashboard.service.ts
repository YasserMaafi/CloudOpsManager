import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertSeverity } from '../alerts/alert-severity.enum.js';
import { AlertStatus } from '../alerts/alert-status.enum.js';
import { Alert } from '../alerts/entities/alert.entity.js';
import { Application } from '../applications/application.entity.js';
import { ApplicationStatus } from '../applications/application-status.enum.js';
import { Metric } from '../monitoring/entities/metric.entity.js';
import { Project } from '../projects/project.entity.js';
import { Server } from '../servers/server.entity.js';
import { ServerStatus } from '../servers/server-status.enum.js';
import { MonitoringRangeDto } from './dto/monitoring-range.dto.js';

const RECENT_MONITORING_WINDOW_MINUTES = 15;
const ACTIVITY_LIMIT = 20;

const RANGE_SECONDS = {
  '1h': 60 * 60,
  '6h': 6 * 60 * 60,
  '24h': 24 * 60 * 60,
  '7d': 7 * 24 * 60 * 60,
} as const;

const BUCKET_SECONDS = {
  '1h': 60,
  '6h': 5 * 60,
  '24h': 15 * 60,
  '7d': 60 * 60,
} as const;

type ActivityEventType =
  | 'ALERT_CREATED'
  | 'ALERT_ACKNOWLEDGED'
  | 'ALERT_RESOLVED'
  | 'SERVER_CREATED'
  | 'APPLICATION_CREATED'
  | 'PROJECT_CREATED';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  description: string;
  occurredAt: Date;
  resourceType: 'alert' | 'server' | 'application' | 'project';
  resourceId: number;
  href: string;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,
    @InjectRepository(Application)
    private readonly applicationRepository: Repository<Application>,
    @InjectRepository(Alert)
    private readonly alertRepository: Repository<Alert>,
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
  ) {}

  async getOverview() {
    const [
      totalProjects,
      totalServers,
      totalApplications,
      totalActiveAlerts,
      totalAcknowledgedAlerts,
      totalResolvedAlerts,
      errorServers,
      runningApplications,
      stoppedApplications,
      errorApplications,
      deployingApplications,
      alertsBySeverity,
      alertsByStatus,
      projectsWithServers,
      latestMetrics,
      monitoringSummary,
    ] = await Promise.all([
      this.projectRepository.count(),
      this.serverRepository.count(),
      this.applicationRepository.count(),
      this.alertRepository.countBy({ status: AlertStatus.ACTIVE }),
      this.alertRepository.countBy({ status: AlertStatus.ACKNOWLEDGED }),
      this.alertRepository.countBy({ status: AlertStatus.RESOLVED }),
      this.serverRepository.countBy({ status: ServerStatus.ERROR }),
      this.applicationRepository.countBy({ status: ApplicationStatus.RUNNING }),
      this.applicationRepository.countBy({ status: ApplicationStatus.STOPPED }),
      this.applicationRepository.countBy({ status: ApplicationStatus.ERROR }),
      this.applicationRepository.countBy({ status: ApplicationStatus.DEPLOYING }),
      this.groupAlertsBy('severity'),
      this.groupAlertsBy('status'),
      this.serverRepository
        .createQueryBuilder('server')
        .select('COUNT(DISTINCT server.projectId)', 'count')
        .getRawOne<{ count: string }>(),
      this.getLatestMetricByServer(),
      this.getRecentMonitoringSummary(),
    ]);

    const onlineServers = latestMetrics.filter(
      (metric) =>
        metric.isUp &&
        metric.serverStatus === ServerStatus.RUNNING,
    ).length;
    const projectsWithServerCount = Number(projectsWithServers?.count ?? 0);

    return {
      totalProjects,
      totalServers,
      totalApplications,
      totalActiveAlerts,
      totalAcknowledgedAlerts,
      totalResolvedAlerts,
      onlineServers,
      offlineServers: Math.max(
        0,
        totalServers - onlineServers - errorServers,
      ),
      errorServers,
      runningApplications,
      stoppedApplications,
      errorApplications,
      deployingApplications,
      alertsBySeverity: this.completeCounts(
        Object.values(AlertSeverity),
        alertsBySeverity,
        'severity',
      ),
      alertsByStatus: this.completeCounts(
        Object.values(AlertStatus),
        alertsByStatus,
        'status',
      ),
      projectsWithServers: projectsWithServerCount,
      projectsWithoutServers: Math.max(
        0,
        totalProjects - projectsWithServerCount,
      ),
      averageCpuUsage: monitoringSummary.averageCpuUsage,
      averageRamUsage: monitoringSummary.averageRamUsage,
      currentMetricTimestamp: monitoringSummary.currentMetricTimestamp,
      monitoringWindowMinutes: RECENT_MONITORING_WINDOW_MINUTES,
    };
  }

  async getMonitoring(range: MonitoringRangeDto['range'] = '24h') {
    if (!(range in RANGE_SECONDS)) {
      throw new BadRequestException('Unsupported monitoring range');
    }

    const end = new Date();
    const start = new Date(end.getTime() - RANGE_SECONDS[range] * 1000);
    const bucketSeconds = BUCKET_SECONDS[range];
    const rows = await this.metricRepository
      .createQueryBuilder('metric')
      .select(
        'to_timestamp(floor(EXTRACT(EPOCH FROM metric.timestamp) / :bucketSeconds) * :bucketSeconds)',
        'bucket',
      )
      .addSelect('AVG(metric."cpuUsage")', 'cpuUsage')
      .addSelect('AVG(metric."ramUsage")', 'ramUsage')
      .addSelect('COUNT(metric.id)', 'sampleCount')
      .where('metric.timestamp >= :start AND metric.timestamp <= :end', {
        start,
        end,
      })
      .andWhere('metric.isUp = true')
      .setParameter('bucketSeconds', bucketSeconds)
      .groupBy('bucket')
      .orderBy('bucket', 'ASC')
      .getRawMany<{
        bucket: Date;
        cpuUsage: string;
        ramUsage: string;
        sampleCount: string;
      }>();

    const points = rows.map((row) => ({
      timestamp: new Date(row.bucket).toISOString(),
      cpuUsage: this.round(Number(row.cpuUsage)),
      ramUsage: this.round(Number(row.ramUsage)),
    }));
    const sampleCount = rows.reduce(
      (total, row) => total + Number(row.sampleCount),
      0,
    );
    const average = (field: 'cpuUsage' | 'ramUsage'): number | null => {
      if (sampleCount === 0) return null;
      const weightedTotal = rows.reduce(
        (total, row) =>
          total + Number(row[field]) * Number(row.sampleCount),
        0,
      );
      return this.round(weightedTotal / sampleCount);
    };

    return {
      range,
      start,
      end,
      bucketSeconds,
      averageCpuUsage: average('cpuUsage'),
      averageRamUsage: average('ramUsage'),
      data: points,
    };
  }

  async getActivity(): Promise<ActivityEvent[]> {
    const [alertsCreated, alertsAcknowledged, alertsResolved, servers, applications, projects] =
      await Promise.all([
        this.alertRepository.find({
          relations: { server: true },
          order: { createdAt: 'DESC', id: 'DESC' },
          take: ACTIVITY_LIMIT,
        }),
        this.alertRepository
          .createQueryBuilder('alert')
          .leftJoinAndSelect('alert.server', 'server')
          .where('alert.acknowledgedAt IS NOT NULL')
          .orderBy('alert.acknowledgedAt', 'DESC')
          .take(ACTIVITY_LIMIT)
          .getMany(),
        this.alertRepository
          .createQueryBuilder('alert')
          .leftJoinAndSelect('alert.server', 'server')
          .where('alert.resolvedAt IS NOT NULL')
          .orderBy('alert.resolvedAt', 'DESC')
          .take(ACTIVITY_LIMIT)
          .getMany(),
        this.serverRepository.find({
          order: { createdAt: 'DESC', id: 'DESC' },
          take: ACTIVITY_LIMIT,
        }),
        this.applicationRepository.find({
          relations: { server: true },
          order: { createdAt: 'DESC', id: 'DESC' },
          take: ACTIVITY_LIMIT,
        }),
        this.projectRepository.find({
          order: { createdAt: 'DESC', id: 'DESC' },
          take: ACTIVITY_LIMIT,
        }),
      ]);

    const events: ActivityEvent[] = [
      ...alertsCreated.map((alert) =>
        this.alertEvent(alert, 'ALERT_CREATED', alert.createdAt, 'created'),
      ),
      ...alertsAcknowledged.map((alert) =>
        this.alertEvent(
          alert,
          'ALERT_ACKNOWLEDGED',
          alert.acknowledgedAt!,
          'acknowledged',
        ),
      ),
      ...alertsResolved.map((alert) =>
        this.alertEvent(
          alert,
          'ALERT_RESOLVED',
          alert.resolvedAt!,
          'resolved',
        ),
      ),
      ...servers.map((server) => ({
        id: `server-created-${server.id}`,
        type: 'SERVER_CREATED' as const,
        description: `Server ${server.name} was created`,
        occurredAt: server.createdAt,
        resourceType: 'server' as const,
        resourceId: server.id,
        href: '/dashboard/servers',
      })),
      ...applications.map((application) => ({
        id: `application-created-${application.id}`,
        type: 'APPLICATION_CREATED' as const,
        description: `Application ${application.name} was created`,
        occurredAt: application.createdAt,
        resourceType: 'application' as const,
        resourceId: application.id,
        href: '/dashboard/applications',
      })),
      ...projects.map((project) => ({
        id: `project-created-${project.id}`,
        type: 'PROJECT_CREATED' as const,
        description: `Project ${project.name} was created`,
        occurredAt: project.createdAt,
        resourceType: 'project' as const,
        resourceId: project.id,
        href: '/dashboard/projects',
      })),
    ];

    return events
      .sort((left, right) => right.occurredAt.getTime() - left.occurredAt.getTime())
      .slice(0, ACTIVITY_LIMIT);
  }

  private async groupAlertsBy(field: 'severity' | 'status') {
    return this.alertRepository
      .createQueryBuilder('alert')
      .select(`alert.${field}`, field)
      .addSelect('COUNT(alert.id)', 'count')
      .groupBy(`alert.${field}`)
      .getRawMany<{ [key: string]: string }>();
  }

  private completeCounts(
    values: string[],
    rows: Array<Record<string, string>>,
    field: string,
  ) {
    return Object.fromEntries(
      values.map((value) => [
        value,
        Number(rows.find((row) => row[field] === value)?.count ?? 0),
      ]),
    );
  }

  private getLatestMetricByServer() {
    return this.metricRepository
      .createQueryBuilder('metric')
      .innerJoin('metric.server', 'server')
      .select('metric.serverId', 'serverId')
      .addSelect('metric.isUp', 'isUp')
      .addSelect('server.status', 'serverStatus')
      .distinctOn(['metric.serverId'])
      .orderBy('metric.serverId', 'ASC')
      .addOrderBy('metric.timestamp', 'DESC')
      .getRawMany<{
        serverId: number;
        isUp: boolean;
        serverStatus: ServerStatus;
      }>();
  }

  private async getRecentMonitoringSummary() {
    const from = new Date(
      Date.now() - RECENT_MONITORING_WINDOW_MINUTES * 60 * 1000,
    );
    const result = await this.metricRepository
      .createQueryBuilder('metric')
      .select('AVG(metric."cpuUsage")', 'averageCpuUsage')
      .addSelect('AVG(metric."ramUsage")', 'averageRamUsage')
      .addSelect('MAX(metric.timestamp)', 'currentMetricTimestamp')
      .where('metric.timestamp >= :from', { from })
      .andWhere('metric.isUp = true')
      .getRawOne<{
        averageCpuUsage: string | null;
        averageRamUsage: string | null;
        currentMetricTimestamp: Date | null;
      }>();

    return {
      averageCpuUsage:
        result?.averageCpuUsage === null ||
        result?.averageCpuUsage === undefined
          ? null
          : this.round(Number(result.averageCpuUsage)),
      averageRamUsage:
        result?.averageRamUsage === null ||
        result?.averageRamUsage === undefined
          ? null
          : this.round(Number(result.averageRamUsage)),
      currentMetricTimestamp: result?.currentMetricTimestamp ?? null,
    };
  }

  private alertEvent(
    alert: Alert,
    type: 'ALERT_CREATED' | 'ALERT_ACKNOWLEDGED' | 'ALERT_RESOLVED',
    occurredAt: Date,
    action: string,
  ): ActivityEvent {
    return {
      id: `${type.toLowerCase()}-${alert.id}`,
      type,
      description: `Alert for ${alert.server?.name ?? 'a server'} was ${action}`,
      occurredAt,
      resourceType: 'alert',
      resourceId: alert.id,
      href: '/dashboard/alerts',
    };
  }

  private round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
