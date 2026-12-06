import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Server } from '../../servers/server.entity.js';
import { AlertMetricType } from '../alert-metric-type.enum.js';
import { AlertSeverity } from '../alert-severity.enum.js';
import type { Alert } from './alert.entity.js';

const percentageTransformer = {
  to: (value: number): number => value,
  from: (value: string | number): number => Number(value),
};

@Entity('alert_rules')
@Check('"threshold" >= 0 AND "threshold" <= 100')
@Index(['serverId', 'enabled'])
export class AlertRule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({
    type: 'enum',
    enum: AlertMetricType,
    enumName: 'alert_rules_metricType_enum',
  })
  metricType: AlertMetricType;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: percentageTransformer,
  })
  threshold: number;

  @Column({
    type: 'enum',
    enum: AlertSeverity,
    enumName: 'alert_rules_severity_enum',
  })
  severity: AlertSeverity;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column()
  serverId: number;

  @ManyToOne('Server', 'alertRules', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'serverId' })
  server: Server;

  @OneToMany('Alert', 'alertRule')
  alerts: Alert[];
}
