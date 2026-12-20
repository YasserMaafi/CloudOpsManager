import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../projects/project.entity.js';
import { CreateEnvironmentDto } from './dto/create-environment.dto.js';
import { EnvironmentFilterDto } from './dto/environment-filter.dto.js';
import { UpdateEnvironmentDto } from './dto/update-environment.dto.js';
import { Environment } from './environment.entity.js';

@Injectable()
export class EnvironmentService {
  constructor(
    @InjectRepository(Environment)
    private readonly environmentRepository: Repository<Environment>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  findAll(filters: EnvironmentFilterDto) {
    const where: {
      projectId?: number;
      type?: EnvironmentFilterDto['type'];
    } = {};
    if (filters.projectId !== undefined) {
      where.projectId = filters.projectId;
    }
    if (filters.type !== undefined) {
      where.type = filters.type;
    }
    return this.environmentRepository.find({
      where,
      relations: { project: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const environment = await this.environmentRepository.findOne({
      where: { id },
      relations: { project: true, applications: true },
    });
    if (!environment) {
      throw new NotFoundException('Environment not found');
    }
    return environment;
  }

  async create(dto: CreateEnvironmentDto) {
    const project = await this.projectRepository.findOne({
      where: { id: dto.projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return this.environmentRepository.save(
      this.environmentRepository.create({
        name: dto.name.trim(),
        type: dto.type,
        project,
        projectId: project.id,
      }),
    );
  }

  async update(id: number, dto: UpdateEnvironmentDto) {
    const environment = await this.findOne(id);
    if (dto.name !== undefined) {
      environment.name = dto.name.trim();
    }
    if (dto.type !== undefined) {
      environment.type = dto.type;
    }
    if (dto.projectId !== undefined) {
      const project = await this.projectRepository.findOne({
        where: { id: dto.projectId },
      });
      if (!project) {
        throw new NotFoundException('Project not found');
      }
      environment.project = project;
      environment.projectId = project.id;
    }
    return this.environmentRepository.save(environment);
  }

  async remove(id: number) {
    const environment = await this.findOne(id);
    if (environment.applications.length > 0) {
      throw new ConflictException(
        'Cannot delete an environment with applications',
      );
    }
    await this.environmentRepository.remove(environment);
  }
}
