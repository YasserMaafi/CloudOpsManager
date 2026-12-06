import { IsEnum, IsInt, IsPositive, IsString, Length } from 'class-validator';
import { EnvironmentType } from '../environment-type.enum.js';

export class CreateEnvironmentDto {
  @IsString()
  @Length(2, 100)
  name: string;

  @IsEnum(EnvironmentType)
  type: EnvironmentType;

  @IsInt()
  @IsPositive()
  projectId: number;
}
