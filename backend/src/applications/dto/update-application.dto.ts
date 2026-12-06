import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Length,
} from 'class-validator';
import { ApplicationStatus } from '../application-status.enum.js';

export class UpdateApplicationDto {
  @IsOptional()
  @IsString()
  @Length(2, 150)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  version?: string;

  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @IsOptional()
  @IsInt()
  @IsPositive()
  serverId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  environmentId?: number;
}
