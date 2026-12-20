import { AlertEvaluationService } from './alert-evaluation.service.js';
import { AlertMetricType } from './alert-metric-type.enum.js';
import { AlertSeverity } from './alert-severity.enum.js';
import { AlertStatus } from './alert-status.enum.js';
import { Metric } from '../monitoring/entities/metric.entity.js';

describe('AlertEvaluationService', () => {
  const server = { id: 12, name: 'test-server' };
  const metric = Object.assign(new Metric(), {
    id: 101,
    serverId: server.id,
    cpuUsage: 82,
    ramUsage: 63,
    isUp: true,
    timestamp: new Date(),
  });
  const rule = {
    id: 5,
    serverId: server.id,
    server,
    name: 'High CPU',
    metricType: AlertMetricType.CPU,
    threshold: 80,
    severity: AlertSeverity.HIGH,
    enabled: true,
  };

  function createService(rules = [rule], existingAlert: object | null = null) {
    const alertRuleRepository = {
      find: vi.fn().mockResolvedValue(rules),
    };
    const alertRepository = {
      findOne: vi.fn().mockResolvedValue(existingAlert),
      create: vi.fn((value) => value),
      save: vi.fn().mockImplementation((value) => Promise.resolve(value)),
    };
    return {
      service: new AlertEvaluationService(
        alertRuleRepository as never,
        alertRepository as never,
      ),
      alertRuleRepository,
      alertRepository,
    };
  }

  it.each([
    [AlertMetricType.CPU, 'cpuUsage', 82],
    [AlertMetricType.RAM, 'ramUsage', 90],
  ] as const)(
    'creates an alert when %s exceeds its threshold',
    async (metricType, metricField, value) => {
      const { service, alertRepository } = createService([
        { ...rule, metricType, threshold: 80 },
      ]);
      const measurement = new Metric();
      Object.assign(measurement, metric, { [metricField]: value });

      await service.evaluate(measurement);

      expect(alertRepository.save).toHaveBeenCalledOnce();
      expect(alertRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          metricId: measurement.id,
          serverId: measurement.serverId,
          triggeredValue: value,
          threshold: 80,
          status: AlertStatus.ACTIVE,
        }),
      );
    },
  );

  it('does not create an alert at or below the threshold', async () => {
    const { service, alertRepository } = createService([
      { ...rule, threshold: 82 },
    ]);

    await service.evaluate(metric);

    expect(alertRepository.save).not.toHaveBeenCalled();
  });

  it('does not create alerts when no enabled rules are found', async () => {
    const { service, alertRuleRepository, alertRepository } = createService([]);

    await service.evaluate(metric);

    expect(alertRuleRepository.find).toHaveBeenCalledWith({
      where: { serverId: metric.serverId, enabled: true },
      relations: { server: true },
    });
    expect(alertRepository.save).not.toHaveBeenCalled();
  });

  it('ignores a disabled rule', async () => {
    const { service, alertRepository } = createService([
      { ...rule, enabled: false },
    ]);

    await service.evaluate(metric);

    expect(alertRepository.save).not.toHaveBeenCalled();
  });

  it.each([AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED])(
    'does not duplicate an existing %s alert',
    async (status) => {
      const { service, alertRepository } = createService([
        { ...rule, metricType: AlertMetricType.CPU },
      ], { id: 9, status });

      await service.evaluate(metric);

      expect(alertRepository.save).not.toHaveBeenCalled();
    },
  );

  it('allows a new incident after the previous alert was resolved', async () => {
    const { service, alertRepository } = createService([
      { ...rule, metricType: AlertMetricType.CPU },
    ]);

    await service.evaluate(metric);

    expect(alertRepository.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          alertRuleId: rule.id,
          serverId: server.id,
          status: expect.anything(),
        }),
      }),
    );
    expect(alertRepository.save).toHaveBeenCalledOnce();
  });

  it('ignores unavailable measurements', async () => {
    const { service, alertRuleRepository, alertRepository } = createService();

    const unavailableMetric = new Metric();
    Object.assign(unavailableMetric, metric, {
      isUp: false,
      cpuUsage: 100,
    });
    await service.evaluate(unavailableMetric);

    expect(alertRuleRepository.find).not.toHaveBeenCalled();
    expect(alertRepository.save).not.toHaveBeenCalled();
  });
});
