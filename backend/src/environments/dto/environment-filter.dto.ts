import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';
import { EnvironmentType } from '../environment-type.enum.js';

export class EnvironmentFilterDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  projectId?: number;

  @IsOptional()
  @IsEnum(EnvironmentType)
  type?: EnvironmentType;
}
