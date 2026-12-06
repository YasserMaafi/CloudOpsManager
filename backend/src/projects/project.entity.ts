import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Environment } from '../environments/environment.entity.js';
import type { Team } from '../teams/team.entity.js';
import type { Server } from '../servers/server.entity.js';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column()
  teamId: number;

  @ManyToOne('Team', 'projects', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'teamId' })
  team: Team;

  @OneToMany('Environment', 'project')
  environments: Environment[];

  @OneToMany('Server', 'project')
  servers: Server[];
}
