import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Project } from '../projects/project.entity.js';
import type { User } from '../users/user.entity.js';

@Entity('teams')
export class Team {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @OneToMany('User', 'team')
  members: User[];

  @OneToMany('Project', 'team')
  projects: Project[];
}
