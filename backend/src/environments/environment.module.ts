import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Project } from '../projects/project.entity.js';
import { EnvironmentController } from './environment.controller.js';
import { Environment } from './environment.entity.js';
import { EnvironmentService } from './environment.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Environment, Project]), AuthModule],
  controllers: [EnvironmentController],
  providers: [EnvironmentService],
  exports: [EnvironmentService],
})
export class EnvironmentModule {}
