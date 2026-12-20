import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Server } from '../servers/server.entity.js';
import { AlertRule } from './entities/alert-rule.entity.js';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto.js';
import { QueryAlertRulesDto } from './dto/query-alert-rules.dto.js';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto.js';

@Injectable()
export class AlertRulesService {
  constructor(
    @InjectRepository(AlertRule)
    private readonly alertRuleRepository: Repository<AlertRule>,
    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,
  ) {}

  async findAll(query: QueryAlertRulesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: { serverId?: number; enabled?: boolean } = {};
    if (query.serverId !== undefined) where.serverId = query.serverId;
    if (query.enabled !== undefined) where.enabled = query.enabled;

    const [data, total] = await this.alertRuleRepository.findAndCount({
      where,
      relations: { server: true },
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit };
  }

  async findOne(id: number) {
    const rule = await this.alertRuleRepository.findOne({
      where: { id },
      relations: { server: true },
    });
    if (!rule) {
      throw new NotFoundException('Alert rule not found');
    }
    return rule;
  }

  async create(dto: CreateAlertRuleDto) {
    const server = await this.findServer(dto.serverId);
    return this.alertRuleRepository.save(
      this.alertRuleRepository.create({
        name: dto.name.trim(),
        metricType: dto.metricType,
        threshold: dto.threshold,
        severity: dto.severity,
        enabled: dto.enabled,
        serverId: server.id,
        server,
      }),
    );
  }

  async update(id: number, dto: UpdateAlertRuleDto) {
    const rule = await this.findOne(id);
    if (dto.serverId !== undefined && dto.serverId !== rule.serverId) {
      rule.server = await this.findServer(dto.serverId);
      rule.serverId = rule.server.id;
    }
    if (dto.name !== undefined) rule.name = dto.name.trim();
    if (dto.metricType !== undefined) rule.metricType = dto.metricType;
    if (dto.threshold !== undefined) rule.threshold = dto.threshold;
    if (dto.severity !== undefined) rule.severity = dto.severity;
    if (dto.enabled !== undefined) rule.enabled = dto.enabled;
    return this.alertRuleRepository.save(rule);
  }

  async remove(id: number) {
    const rule = await this.findOne(id);
    await this.alertRuleRepository.remove(rule);
  }

  private async findServer(id: number) {
    const server = await this.serverRepository.findOne({ where: { id } });
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    return server;
  }
}
