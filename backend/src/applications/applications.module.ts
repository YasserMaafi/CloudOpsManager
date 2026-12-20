import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Environment } from '../environments/environment.entity.js';
import { Server } from '../servers/server.entity.js';
import { Application } from './application.entity.js';
import { ApplicationsController } from './applications.controller.js';
import { ApplicationsService } from './applications.service.js';
import { EnvironmentApplicationsController } from './environment-applications.controller.js';
import { ServerApplicationsController } from './server-applications.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Application, Server, Environment]),
    AuthModule,
  ],
  controllers: [
    ApplicationsController,
    ServerApplicationsController,
    EnvironmentApplicationsController,
  ],
  providers: [ApplicationsService],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
