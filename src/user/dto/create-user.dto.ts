import {
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: 'Staff ID associated with the user' })
  @IsNotEmpty()
  @IsString()
  staffId: string;

  @ApiProperty({ description: 'Username for login' })
  @IsNotEmpty()
  @IsString()
  @MinLength(4)
  @MaxLength(60)
  username: string;

  @ApiProperty({ description: 'User password' })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @ApiProperty({
    description: 'User role',
    enum: ['user', 'admin'],
    default: 'user',
    required: false,
  })
  @IsOptional()
  @IsEnum(['user', 'admin'])
  role?: string;
}
