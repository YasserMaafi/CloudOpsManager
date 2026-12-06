import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Project } from '../projects/project.entity.js';
import { CreateServerDto } from './dto/create-server.dto.js';
import { QueryServersDto } from './dto/query-servers.dto.js';
import { UpdateServerDto } from './dto/update-server.dto.js';
import { Server } from './server.entity.js';
import { Metric } from '../monitoring/entities/metric.entity.js';
import { Alert } from '../alerts/entities/alert.entity.js';

@Injectable()
export class ServersService {
  constructor(
    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
    @InjectRepository(Alert)
    private readonly alertRepository: Repository<Alert>,
  ) {}

  async findAll(query: QueryServersDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Record<string, unknown> = {};
    if (query.projectId !== undefined) {
      where.projectId = query.projectId;
    }
    if (query.provider !== undefined) {
      where.provider = query.provider;
    }
    if (query.status !== undefined) {
      where.status = query.status;
    }
    if (query.region) {
      where.region = ILike(`%${query.region.trim()}%`);
    }
    if (query.search) {
      where.name = ILike(`%${query.search.trim()}%`);
    }

    const [data, total] = await this.serverRepository.findAndCount({
      where,
      relations: { project: true },
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit };
  }

  async findOne(id: number) {
    const server = await this.serverRepository.findOne({
      where: { id },
      relations: { project: true, applications: true },
    });
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    return server;
  }

  async getDetails(id: number) {
    return this.findOne(id);
  }

  async findByProject(projectId: number) {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return this.serverRepository.find({
      where: { projectId },
      relations: { project: true },
      order: { id: 'ASC' },
    });
  }

  async create(dto: CreateServerDto) {
    await this.ensureProject(dto.projectId);
    await this.ensureUniqueIp(dto.ip);
    return this.serverRepository.save(
      this.serverRepository.create({
        name: dto.name.trim(),
        provider: dto.provider,
        region: dto.region.trim(),
        cpu: dto.cpu,
        ram: dto.ram,
        storage: dto.storage,
        ip: dto.ip,
        status: dto.status,
        projectId: dto.projectId,
      }),
    );
  }

  async update(id: number, dto: UpdateServerDto) {
    const server = await this.findOne(id);
    if (dto.projectId !== undefined) {
      await this.ensureProject(dto.projectId);
    }
    if (dto.ip !== undefined && dto.ip !== server.ip) {
      await this.ensureUniqueIp(dto.ip);
    }
    if (dto.name !== undefined) server.name = dto.name.trim();
    if (dto.provider !== undefined) server.provider = dto.provider;
    if (dto.region !== undefined) server.region = dto.region.trim();
    if (dto.cpu !== undefined) server.cpu = dto.cpu;
    if (dto.ram !== undefined) server.ram = dto.ram;
    if (dto.storage !== undefined) server.storage = dto.storage;
    if (dto.ip !== undefined) server.ip = dto.ip;
    if (dto.status !== undefined) server.status = dto.status;
    if (dto.projectId !== undefined) server.projectId = dto.projectId;
    return this.serverRepository.save(server);
  }

  async remove(id: number) {
    const server = await this.findOne(id);
    if ((await this.metricRepository.countBy({ serverId: id })) > 0) {
      throw new ConflictException(
        'Cannot delete a server with monitoring history',
      );
    }
    if ((await this.alertRepository.countBy({ serverId: id })) > 0) {
      throw new ConflictException('Cannot delete a server with alert history');
    }
    if (server.applications.length > 0) {
      throw new ConflictException(
        'Cannot delete a server with applications',
      );
    }
    await this.serverRepository.remove(server);
  }

  private async ensureProject(projectId: number) {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
  }

  private async ensureUniqueIp(ip: string) {
    const existing = await this.serverRepository.findOne({ where: { ip } });
    if (existing) {
      throw new ConflictException('A server with this IP address already exists');
    }
  }
}
