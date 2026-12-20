import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertSeverity } from './alert-severity.enum.js';
import { AlertStatus } from './alert-status.enum.js';
import { Alert } from './entities/alert.entity.js';
import { QueryAlertsDto } from './dto/query-alerts.dto.js';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(Alert)
    private readonly alertRepository: Repository<Alert>,
  ) {}

  async findAll(query: QueryAlertsDto) {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    if (from && to && from > to) {
      throw new BadRequestException(
        '"from" must be earlier than or equal to "to"',
      );
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.alertRepository
      .createQueryBuilder('alert')
      .leftJoinAndSelect('alert.server', 'server')
      .leftJoinAndSelect('alert.alertRule', 'alertRule')
      .orderBy('alert.createdAt', 'DESC')
      .addOrderBy('alert.id', 'DESC');

    if (query.status !== undefined) {
      qb.andWhere('alert.status = :status', { status: query.status });
    }
    if (query.severity !== undefined) {
      qb.andWhere('alert.severity = :severity', { severity: query.severity });
    }
    if (query.serverId !== undefined) {
      qb.andWhere('alert.serverId = :serverId', { serverId: query.serverId });
    }
    if (from) qb.andWhere('alert.createdAt >= :from', { from });
    if (to) qb.andWhere('alert.createdAt <= :to', { to });

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: number) {
    const alert = await this.alertRepository.findOne({
      where: { id },
      relations: { server: true, alertRule: true },
    });
    if (!alert) {
      throw new NotFoundException('Alert not found');
    }
    return alert;
  }

  async getOverview() {
    const [active, acknowledged, resolved, bySeverity] = await Promise.all([
      this.countByStatus(AlertStatus.ACTIVE),
      this.countByStatus(AlertStatus.ACKNOWLEDGED),
      this.countByStatus(AlertStatus.RESOLVED),
      this.alertRepository
        .createQueryBuilder('alert')
        .select('alert.severity', 'severity')
        .addSelect('COUNT(alert.id)', 'count')
        .groupBy('alert.severity')
        .getRawMany<{ severity: AlertSeverity; count: string }>(),
    ]);

    return {
      active,
      acknowledged,
      resolved,
      total: active + acknowledged + resolved,
      bySeverity: Object.fromEntries(
        Object.values(AlertSeverity).map((severity) => [
          severity,
          Number(
            bySeverity.find((entry) => entry.severity === severity)?.count ?? 0,
          ),
        ]),
      ),
    };
  }

  async acknowledge(id: number) {
    return this.transition(
      id,
      [AlertStatus.ACTIVE],
      AlertStatus.ACKNOWLEDGED,
      { acknowledgedAt: new Date() },
    );
  }

  async resolve(id: number) {
    return this.transition(
      id,
      [AlertStatus.ACTIVE, AlertStatus.ACKNOWLEDGED],
      AlertStatus.RESOLVED,
      { resolvedAt: new Date() },
    );
  }

  private async transition(
    id: number,
    allowedStatuses: AlertStatus[],
    nextStatus: AlertStatus,
    timestamps: { acknowledgedAt?: Date; resolvedAt?: Date },
  ) {
    const result = await this.alertRepository
      .createQueryBuilder()
      .update(Alert)
      .set({ status: nextStatus, ...timestamps })
      .where('"id" = :id', { id })
      .andWhere('"status" IN (:...allowedStatuses)', { allowedStatuses })
      .execute();

    if (result.affected !== 1) {
      const current = await this.alertRepository.findOne({ where: { id } });
      if (!current) {
        throw new NotFoundException('Alert not found');
      }
      throw new ConflictException(
        `Cannot change an alert with status ${current.status} to ${nextStatus}`,
      );
    }
    return this.findOne(id);
  }

  private countByStatus(status: AlertStatus) {
    return this.alertRepository.count({ where: { status } });
  }
}
