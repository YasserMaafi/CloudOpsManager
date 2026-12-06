import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';
import type { Project } from '../projects/project.entity.js';
import type { Application } from '../applications/application.entity.js';
import { EnvironmentType } from './environment-type.enum.js';

@Entity('environments')
export class Environment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: EnvironmentType })
  type: EnvironmentType;

  @Column()
  projectId: number;

  @ManyToOne('Project', 'environments', {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @OneToMany('Application', 'environment')
  applications: Application[];
}
