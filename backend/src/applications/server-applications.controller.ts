import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ApplicationsService } from './applications.service.js';

@Controller('servers')
@UseGuards(JwtAuthGuard)
export class ServerApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get(':serverId/applications')
  findByServer(@Param('serverId', ParseIntPipe) serverId: number) {
    return this.applicationsService.findByServer(serverId);
  }
}
