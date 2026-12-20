import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Project } from '../projects/project.entity.js';
import { ProjectServersController } from './project-servers.controller.js';
import { Server } from './server.entity.js';
import { Metric } from '../monitoring/entities/metric.entity.js';
import { Alert } from '../alerts/entities/alert.entity.js';
import { ServersController } from './servers.controller.js';
import { ServersService } from './servers.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Server, Project, Metric, Alert]),
    AuthModule,
  ],
  controllers: [ServersController, ProjectServersController],
  providers: [ServersService],
  exports: [ServersService],
})
export class ServersModule {}
