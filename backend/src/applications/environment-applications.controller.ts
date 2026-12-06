import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ApplicationsService } from './applications.service.js';

@Controller('environments')
@UseGuards(JwtAuthGuard)
export class EnvironmentApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get(':environmentId/applications')
  findByEnvironment(
    @Param('environmentId', ParseIntPipe) environmentId: number,
  ) {
    return this.applicationsService.findByEnvironment(environmentId);
  }
}
