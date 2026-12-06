import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Server } from '../../servers/server.entity.js';
import type { Alert } from '../../alerts/entities/alert.entity.js';

const percentageTransformer = {
  to: (value: number): number => value,
  from: (value: string | number): number => Number(value),
};

@Entity('metrics')
@Check('"cpuUsage" >= 0 AND "cpuUsage" <= 100')
@Check('"ramUsage" >= 0 AND "ramUsage" <= 100')
@Index(['serverId', 'timestamp'])
export class Metric {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: percentageTransformer,
  })
  cpuUsage: number;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: percentageTransformer,
  })
  ramUsage: number;

  @Column({ type: 'boolean' })
  isUp: boolean;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;

  @Column()
  serverId: number;

  @ManyToOne('Server', 'metrics', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'serverId' })
  server: Server;

  @OneToMany('Alert', 'metric')
  alerts: Alert[];
}
