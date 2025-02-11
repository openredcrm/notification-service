import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStaffDto {
  @ApiProperty({ description: 'First name of the staff member' })
  @IsString()
  @Length(1, 60)
  first_name: string;

  @ApiProperty({ description: 'Last name of the staff member' })
  @IsString()
  @Length(1, 60)
  last_name: string;

  @ApiProperty({
    description: 'Email of the staff member',
    example: 'staff@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Cellphone number of the staff member',
    required: false,
  })
  @IsOptional()
  @IsString()
  cellphone?: string;

  @ApiProperty({
    description: 'Gender of the staff member',
    enum: ['Male', 'Female', 'Other'],
  })
  @IsEnum(['Male', 'Female', 'Other'])
  gender: string;

  @ApiProperty({
    description: 'Birth date of the staff member',
    example: '1990-05-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  birth_date?: string;

  @ApiProperty({
    description: 'Occupation of the staff member',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(1, 160)
  occupation?: string;

  @ApiProperty({ description: 'Address of the staff member', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    description: 'Phone number of the staff member',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Person code associated with the staff member',
    required: false,
  })
  @IsOptional()
  @IsString()
  person_code?: string;

  @ApiProperty({
    description: 'CI of the staff member',
    required: false,
  })
  @IsOptional()
  @IsString()
  ci?: string;
}
