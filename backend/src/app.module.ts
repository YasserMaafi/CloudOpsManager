import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import databaseConfig from './config/database.config.js';
import authConfig from './config/auth.config.js';
import { AuthModule } from './auth/auth.module.js';
import { HealthModule } from './health/health.module.js';
import { TeamModule } from './teams/team.module.js';
import { ProjectModule } from './projects/project.module.js';
import { EnvironmentModule } from './environments/environment.module.js';
import { ServersModule } from './servers/servers.module.js';
import { ApplicationsModule } from './applications/applications.module.js';
import monitoringConfig from './config/monitoring.config.js';
import { ScheduleModule } from '@nestjs/schedule';
import { MonitoringModule } from './monitoring/monitoring.module.js';
import { AlertsModule } from './alerts/alerts.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { validateEnvironment } from './config/validate-environment.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, authConfig, monitoringConfig],
      envFilePath: ['.env'],
      validate: validateEnvironment,
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('database.host'),
        port: configService.getOrThrow<number>('database.port'),
        username: configService.getOrThrow<string>('database.username'),
        password: configService.getOrThrow<string>('database.password'),
        database: configService.getOrThrow<string>('database.database'),
        autoLoadEntities: true,
        synchronize: false,
        migrations: ['dist/migrations/*.js'],
        migrationsRun: false,
      }),
    }),
    AuthModule,
    UsersModule,
    TeamModule,
    ProjectModule,
    EnvironmentModule,
    ServersModule,
    ApplicationsModule,
    MonitoringModule,
    AlertsModule,
    DashboardModule,
    HealthModule,
  ],
})
export class AppModule {}
