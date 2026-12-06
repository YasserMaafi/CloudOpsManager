import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Metric } from '../../monitoring/entities/metric.entity.js';
import type { Server } from '../../servers/server.entity.js';
import { AlertSeverity } from '../alert-severity.enum.js';
import { AlertStatus } from '../alert-status.enum.js';
import type { AlertRule } from './alert-rule.entity.js';

const percentageTransformer = {
  to: (value: number): number => value,
  from: (value: string | number): number => Number(value),
};

@Entity('alerts')
@Check('"triggeredValue" >= 0 AND "triggeredValue" <= 100')
@Check('"threshold" >= 0 AND "threshold" <= 100')
@Index(['serverId', 'createdAt'])
@Index(['status', 'createdAt'])
@Index(['alertRuleId'])
@Index(['metricId'])
@Index('UQ_alerts_open_rule_server', ['serverId', 'alertRuleId'], {
  unique: true,
  where: `"alertRuleId" IS NOT NULL AND "status" IN ('ACTIVE', 'ACKNOWLEDGED')`,
})
export class Alert {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'varchar', length: 120 })
  alertRuleName: string;

  @Column({
    type: 'enum',
    enum: AlertSeverity,
    enumName: 'alerts_severity_enum',
  })
  severity: AlertSeverity;

  @Column({
    type: 'enum',
    enum: AlertStatus,
    enumName: 'alerts_status_enum',
    default: AlertStatus.ACTIVE,
  })
  status: AlertStatus;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: percentageTransformer,
  })
  triggeredValue: number;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: percentageTransformer,
  })
  threshold: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  acknowledgedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt: Date | null;

  @Column()
  serverId: number;

  @Column({ type: 'integer', nullable: true })
  alertRuleId: number | null;

  @Column({ type: 'integer', nullable: true })
  metricId: number | null;

  @ManyToOne('Server', 'alerts', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'serverId' })
  server: Server;

  @ManyToOne('AlertRule', 'alerts', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'alertRuleId' })
  alertRule: AlertRule | null;

  @ManyToOne('Metric', 'alerts', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'metricId' })
  metric: Metric | null;
}
