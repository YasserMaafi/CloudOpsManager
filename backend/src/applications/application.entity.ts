import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Environment } from '../environments/environment.entity.js';
import type { Server } from '../servers/server.entity.js';
import { ApplicationStatus } from './application-status.enum.js';

@Entity('applications')
@Index(['serverId', 'status'])
@Index(['environmentId', 'status'])
export class Application {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  version: string;

  @Column({ type: 'enum', enum: ApplicationStatus, default: ApplicationStatus.STOPPED })
  status: ApplicationStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column()
  serverId: number;

  @ManyToOne('Server', 'applications', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'serverId' })
  server: Server;

  @Column()
  environmentId: number;

  @ManyToOne('Environment', 'applications', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'environmentId' })
  environment: Environment;
}
