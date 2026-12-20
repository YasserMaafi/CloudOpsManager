import {
  IsEnum,
  IsInt,
  IsPositive,
  IsString,
  Length,
} from 'class-validator';
import { ApplicationStatus } from '../application-status.enum.js';

export class CreateApplicationDto {
  @IsString()
  @Length(2, 150)
  name: string;

  @IsString()
  @Length(1, 100)
  version: string;

  @IsEnum(ApplicationStatus)
  status: ApplicationStatus;

  @IsInt()
  @IsPositive()
  serverId: number;

  @IsInt()
  @IsPositive()
  environmentId: number;
}
