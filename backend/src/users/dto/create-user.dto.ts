import { IsEmail, IsEnum, IsOptional, IsString, Length, MinLength } from 'class-validator';
import { UserRole } from '../user-role.enum.js';

export class CreateUserDto {
  @IsEmail()
  @Length(3, 254)
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsString()
  @Length(1, 150)
  fullName?: string;

  @IsEnum(UserRole)
  role: UserRole;
}
