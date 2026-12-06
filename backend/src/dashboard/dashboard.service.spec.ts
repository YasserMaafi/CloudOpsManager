import { AlertSeverity } from '../alerts/alert-severity.enum.js';
import { AlertStatus } from '../alerts/alert-status.enum.js';
import { ApplicationStatus } from '../applications/application-status.enum.js';
import { ServerStatus } from '../servers/server-status.enum.js';
import { DashboardService } from './dashboard.service.js';

function createQueryBuilder(terminals: {
  getRawOne?: () => unknown;
  getRawMany?: () => unknown;
}) {
  const builder: Record<string, unknown> = {};
  for (const method of [
    'select',
    'addSelect',
    'where',
    'andWhere',
    'groupBy',
    'orderBy',
    'addOrderBy',
    'distinctOn',
    'innerJoin',
    'leftJoinAndSelect',
    'setParameter',
  ]) {
    builder[method] = vi.fn(() => builder);
  }
  builder.getRawOne = vi.fn(async () => terminals.getRawOne?.());
  builder.getRawMany = vi.fn(async () => terminals.getRawMany?.());
  return builder as never;
}

describe('DashboardService.getOverview', () => {
  function makeService(data: { populated: boolean }) {
    const projectRepository = {
      count: vi.fn().mockResolvedValue(data.populated ? 2 : 0),
    };
    const serverRepository = {
      count: vi.fn().mockResolvedValue(data.populated ? 3 : 0),
      countBy: vi
        .fn()
        .mockResolvedValue(
          data.populated ? 1 : 0,
        ),
      createQueryBuilder: vi.fn(() =>
        createQueryBuilder({
          getRawOne: () => ({ count: data.populated ? '1' : '0' }),
        }),
      ),
    };
    const applicationRepository = {
      count: vi.fn().mockResolvedValue(data.populated ? 4 : 0),
      countBy: vi.fn(async ({ status }: { status: ApplicationStatus }) => {
        if (!data.populated) return 0;
        return {
          [ApplicationStatus.RUNNING]: 1,
          [ApplicationStatus.STOPPED]: 1,
          [ApplicationStatus.ERROR]: 1,
          [ApplicationStatus.DEPLOYING]: 1,
        }[status];
      }),
    };
    const alertRepository = {
      countBy: vi.fn(async ({ status }: { status: AlertStatus }) => {
        if (!data.populated) return 0;
        return {
          [AlertStatus.ACTIVE]: 2,
          [AlertStatus.ACKNOWLEDGED]: 1,
          [AlertStatus.RESOLVED]: 3,
        }[status];
      }),
      createQueryBuilder: vi
        .fn()
        .mockImplementationOnce(() =>
          createQueryBuilder({
            getRawMany: () =>
              data.populated
                ? [
                    { severity: AlertSeverity.HIGH, count: '2' },
                    { severity: AlertSeverity.CRITICAL, count: '1' },
                  ]
                : [],
          }),
        )
        .mockImplementationOnce(() =>
          createQueryBuilder({
            getRawMany: () =>
              data.populated
                ? [
                    { status: AlertStatus.ACTIVE, count: '2' },
                    { status: AlertStatus.ACKNOWLEDGED, count: '1' },
                    { status: AlertStatus.RESOLVED, count: '3' },
                  ]
                : [],
          }),
        ),
    };
    const latestMetrics = data.populated
      ? [
          { isUp: true, serverStatus: ServerStatus.RUNNING },
          { isUp: false, serverStatus: ServerStatus.STOPPED },
          { isUp: false, serverStatus: ServerStatus.ERROR },
        ]
      : [];
    const metricRepository = {
      createQueryBuilder: vi
        .fn()
        .mockImplementationOnce(() =>
          createQueryBuilder({ getRawMany: () => latestMetrics }),
        )
        .mockImplementationOnce(() =>
          createQueryBuilder({
            getRawOne: () =>
              data.populated
                ? {
                    averageCpuUsage: '42.25',
                    averageRamUsage: '53.75',
                    currentMetricTimestamp: new Date('2026-12-06T18:00:00Z'),
                  }
                : {
                    averageCpuUsage: null,
                    averageRamUsage: null,
                    currentMetricTimestamp: null,
                  },
          }),
        ),
    };

    return new DashboardService(
      projectRepository as never,
      serverRepository as never,
      applicationRepository as never,
      alertRepository as never,
      metricRepository as never,
    );
  }

  it('returns zero counts and unavailable monitoring values for an empty database', async () => {
    const overview = await makeService({ populated: false }).getOverview();

    expect(overview).toMatchObject({
      totalProjects: 0,
      totalServers: 0,
      totalApplications: 0,
      totalActiveAlerts: 0,
      onlineServers: 0,
      offlineServers: 0,
      errorServers: 0,
      projectsWithServers: 0,
      projectsWithoutServers: 0,
      averageCpuUsage: null,
      averageRamUsage: null,
      currentMetricTimestamp: null,
    });
    expect(Object.values(overview.alertsBySeverity)).toEqual([0, 0, 0, 0]);
    expect(Object.values(overview.alertsByStatus)).toEqual([0, 0, 0]);
  });

  it('aggregates server, application, project, alert, and monitoring statistics', async () => {
    const overview = await makeService({ populated: true }).getOverview();

    expect(overview).toMatchObject({
      totalProjects: 2,
      totalServers: 3,
      totalApplications: 4,
      totalActiveAlerts: 2,
      totalAcknowledgedAlerts: 1,
      totalResolvedAlerts: 3,
      onlineServers: 1,
      offlineServers: 1,
      errorServers: 1,
      runningApplications: 1,
      stoppedApplications: 1,
      errorApplications: 1,
      deployingApplications: 1,
      projectsWithServers: 1,
      projectsWithoutServers: 1,
      averageCpuUsage: 42.25,
      averageRamUsage: 53.75,
      monitoringWindowMinutes: 15,
    });
    expect(overview.alertsBySeverity).toEqual({
      LOW: 0,
      MEDIUM: 0,
      HIGH: 2,
      CRITICAL: 1,
    });
    expect(overview.alertsByStatus).toEqual({
      ACTIVE: 2,
      ACKNOWLEDGED: 1,
      RESOLVED: 3,
    });
  });
});
