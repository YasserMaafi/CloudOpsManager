import {
  IsEnum,
  IsIP,
  IsInt,
  IsPositive,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { ServerProvider } from '../server-provider.enum.js';
import { ServerStatus } from '../server-status.enum.js';

export class CreateServerDto {
  @IsString()
  @Length(2, 150)
  name: string;

  @IsEnum(ServerProvider)
  provider: ServerProvider;

  @IsString()
  @Length(2, 100)
  region: string;

  @IsInt()
  @Min(1)
  @Max(1024)
  cpu: number;

  @IsInt()
  @Min(1)
  @Max(1048576)
  ram: number;

  @IsInt()
  @Min(1)
  @Max(10485760)
  storage: number;

  @IsIP()
  ip: string;

  @IsEnum(ServerStatus)
  status: ServerStatus;

  @IsInt()
  @IsPositive()
  projectId: number;
}
