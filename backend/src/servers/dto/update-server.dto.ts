import {
  IsEnum,
  IsIP,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { ServerProvider } from '../server-provider.enum.js';
import { ServerStatus } from '../server-status.enum.js';

export class UpdateServerDto {
  @IsOptional()
  @IsString()
  @Length(2, 150)
  name?: string;

  @IsOptional()
  @IsEnum(ServerProvider)
  provider?: ServerProvider;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  region?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1024)
  cpu?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1048576)
  ram?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10485760)
  storage?: number;

  @IsOptional()
  @IsIP()
  ip?: string;

  @IsOptional()
  @IsEnum(ServerStatus)
  status?: ServerStatus;

  @IsOptional()
  @IsInt()
  @IsPositive()
  projectId?: number;
}
