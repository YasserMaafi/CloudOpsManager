import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import type { Project } from '../projects/project.entity.js';
import type { Application } from '../applications/application.entity.js';
import type { Metric } from '../monitoring/entities/metric.entity.js';
import type { Alert } from '../alerts/entities/alert.entity.js';
import type { AlertRule } from '../alerts/entities/alert-rule.entity.js';
import { ServerProvider } from './server-provider.enum.js';
import { ServerStatus } from './server-status.enum.js';

@Entity('servers')
@Index(['projectId', 'status'])
export class Server {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: ServerProvider })
  provider: ServerProvider;

  @Column()
  region: string;

  @Column({ type: 'integer' })
  cpu: number;

  @Column({ type: 'integer' })
  ram: number;

  @Column({ type: 'integer' })
  storage: number;

  @Column({ unique: true })
  ip: string;

  @Column({ type: 'enum', enum: ServerStatus, default: ServerStatus.RUNNING })
  status: ServerStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column()
  projectId: number;

  @ManyToOne('Project', 'servers', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @OneToMany('Application', 'server')
  applications: Application[];

  @OneToMany('Metric', 'server')
  metrics: Metric[];

  @OneToMany('AlertRule', 'server')
  alertRules: AlertRule[];

  @OneToMany('Alert', 'server')
  alerts: Alert[];
}
