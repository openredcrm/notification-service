import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateNotificationDto {
  @ApiProperty({
    description: 'Recipient ID (User receiving the notification)',
  })
  @IsNotEmpty()
  @IsInt()
  recipient_id: number;

  @ApiProperty({ description: 'Notification message' })
  @IsNotEmpty()
  @IsString()
  message: string;

  @ApiProperty({ description: 'Type of notification (e.g., email, sms, push)' })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({
    description: 'Notification status (0 = unread, 1 = read)',
    required: false,
    default: 0,
  })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}
