import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Environment } from '../environments/environment.entity.js';
import { Server } from '../servers/server.entity.js';
import { Application } from './application.entity.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';
import { QueryApplicationsDto } from './dto/query-applications.dto.js';
import { UpdateApplicationDto } from './dto/update-application.dto.js';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application)
    private readonly applicationRepository: Repository<Application>,
    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,
    @InjectRepository(Environment)
    private readonly environmentRepository: Repository<Environment>,
  ) {}

  async findAll(query: QueryApplicationsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.server', 'server')
      .leftJoinAndSelect('server.project', 'serverProject')
      .leftJoinAndSelect('application.environment', 'environment')
      .leftJoinAndSelect('environment.project', 'environmentProject')
      .orderBy('application.id', 'ASC');

    if (query.serverId !== undefined) {
      qb.andWhere('application.serverId = :serverId', {
        serverId: query.serverId,
      });
    }
    if (query.environmentId !== undefined) {
      qb.andWhere('application.environmentId = :environmentId', {
        environmentId: query.environmentId,
      });
    }
    if (query.projectId !== undefined) {
      qb.andWhere('server.projectId = :projectId', {
        projectId: query.projectId,
      });
    }
    if (query.status !== undefined) {
      qb.andWhere('application.status = :status', { status: query.status });
    }
    if (query.name) {
      qb.andWhere('application.name ILIKE :name', {
        name: `%${query.name.trim()}%`,
      });
    }

    qb.skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: number) {
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: {
        server: { project: true },
        environment: { project: true },
      },
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }
    return application;
  }

  async findByServer(serverId: number) {
    const server = await this.serverRepository.findOne({
      where: { id: serverId },
    });
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    return this.applicationRepository.find({
      where: { serverId },
      relations: {
        server: { project: true },
        environment: { project: true },
      },
      order: { id: 'ASC' },
    });
  }

  async findByEnvironment(environmentId: number) {
    const environment = await this.environmentRepository.findOne({
      where: { id: environmentId },
    });
    if (!environment) {
      throw new NotFoundException('Environment not found');
    }
    return this.applicationRepository.find({
      where: { environmentId },
      relations: {
        server: { project: true },
        environment: { project: true },
      },
      order: { id: 'ASC' },
    });
  }

  async create(dto: CreateApplicationDto) {
    await this.validateAssociation(dto.serverId, dto.environmentId);
    return this.applicationRepository.save(
      this.applicationRepository.create({
        name: dto.name.trim(),
        version: dto.version.trim(),
        status: dto.status,
        serverId: dto.serverId,
        environmentId: dto.environmentId,
      }),
    );
  }

  async update(id: number, dto: UpdateApplicationDto) {
    const application = await this.findOne(id);
    const serverId = dto.serverId ?? application.serverId;
    const environmentId = dto.environmentId ?? application.environmentId;
    await this.validateAssociation(serverId, environmentId);

    if (dto.name !== undefined) application.name = dto.name.trim();
    if (dto.version !== undefined) application.version = dto.version.trim();
    if (dto.status !== undefined) application.status = dto.status;
    application.serverId = serverId;
    application.environmentId = environmentId;
    return this.applicationRepository.save(application);
  }

  async remove(id: number) {
    const application = await this.findOne(id);
    await this.applicationRepository.remove(application);
  }

  private async validateAssociation(serverId: number, environmentId: number) {
    const server = await this.serverRepository.findOne({
      where: { id: serverId },
    });
    if (!server) {
      throw new NotFoundException('Server not found');
    }

    const environment = await this.environmentRepository.findOne({
      where: { id: environmentId },
    });
    if (!environment) {
      throw new NotFoundException('Environment not found');
    }

    if (server.projectId !== environment.projectId) {
      throw new BadRequestException(
        'Server and environment must belong to the same project',
      );
    }
  }
}
