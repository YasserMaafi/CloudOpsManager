import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from '../teams/team.entity.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { Project } from './project.entity.js';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Team) private readonly teamRepository: Repository<Team>,
  ) {}

  findAll() {
    return this.projectRepository.find({
      relations: { team: true, environments: true, servers: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const project = await this.projectRepository.findOne({
      where: { id },
      relations: { team: true, environments: true, servers: true },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async getEnvironments(id: number) {
    const project = await this.findOne(id);
    return project.environments;
  }

  async create(dto: CreateProjectDto) {
    const team = await this.teamRepository.findOne({
      where: { id: dto.teamId },
    });
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    return this.projectRepository.save(
      this.projectRepository.create({
        name: dto.name.trim(),
        description: dto.description.trim(),
        team,
        teamId: team.id,
      }),
    );
  }

  async update(id: number, dto: UpdateProjectDto) {
    const project = await this.findOne(id);
    if (dto.name !== undefined) {
      project.name = dto.name.trim();
    }
    if (dto.description !== undefined) {
      project.description = dto.description.trim();
    }
    if (dto.teamId !== undefined) {
      const team = await this.teamRepository.findOne({
        where: { id: dto.teamId },
      });
      if (!team) {
        throw new NotFoundException('Team not found');
      }
      project.team = team;
      project.teamId = team.id;
    }
    return this.projectRepository.save(project);
  }

  async remove(id: number) {
    const project = await this.findOne(id);
    if (project.environments.length > 0) {
      throw new ConflictException(
        'Cannot delete a project with environments',
      );
    }
    if (project.servers.length > 0) {
      throw new ConflictException(
        'Cannot delete a project with servers',
      );
    }
    await this.projectRepository.remove(project);
  }
}
