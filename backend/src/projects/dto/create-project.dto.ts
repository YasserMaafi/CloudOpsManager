import { IsInt, IsPositive, IsString, Length } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @Length(2, 150)
  name: string;

  @IsString()
  @Length(1, 2000)
  description: string;

  @IsInt()
  @IsPositive()
  teamId: number;
}
