import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ServersService } from './servers.service.js';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectServersController {
  constructor(private readonly serversService: ServersService) {}

  @Get(':projectId/servers')
  findByProject(@Param('projectId', ParseIntPipe) projectId: number) {
    return this.serversService.findByProject(projectId);
  }
}
