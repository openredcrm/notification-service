import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse as SwaggerApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '../auth/enums/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Logger } from '@nestjs/common';
import { ApiResponse } from '../common/helpers/response.helper';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notifications')
export class NotificationController {
  private readonly logger = new Logger(NotificationController.name);

  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new notification' })
  @SwaggerApiResponse({
    status: HttpStatus.CREATED,
    description: 'Notification successfully created',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Recipient User not found',
  })
  async create(@Body() createNotificationDto: CreateNotificationDto) {
    try {
      this.logger.log('Creating a new notification...');
      const notification = await this.notificationService.create(
        createNotificationDto,
      );

      return ApiResponse.created('Notification created successfully', {
        id: notification.id,
        recipient_id: notification.recipient.id,
        message: notification.message,
        type: notification.type,
        status: notification.status,
        sent_at: notification.sent_at,
        created_at: notification.created_at,
      });
    } catch (error) {
      this.logger.error(`Error creating notification: ${error.message}`);
      throw error;
    }
  }

  @Get()
  @Roles(Role.ADMIN, Role.USER)
  @ApiOperation({ summary: 'Get all notifications' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'List of notifications',
  })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    try {
      this.logger.log(
        `Fetching all notifications - Page: ${page}, Limit: ${limit}`,
      );
      const { data, total } = await this.notificationService.findAll({
        page,
        limit,
      });

      return ApiResponse.success('Notifications retrieved successfully', {
        notifications: data.map((notification) => ({
          id: notification.id,
          recipient_id: notification.recipient.id,
          message: notification.message,
          type: notification.type,
          status: notification.status,
          sent_at: notification.sent_at,
          created_at: notification.created_at,
        })),
        total,
        page,
        limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching notifications: ${error.message}`);
      throw error;
    }
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.USER)
  @ApiOperation({ summary: 'Get notification by ID' })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'Notification found',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Notification not found',
  })
  async findOne(@Param('id') id: number) {
    try {
      this.logger.log(`Fetching notification with ID: ${id}`);
      return await this.notificationService.findOne(id);
    } catch (error) {
      this.logger.error(`Error fetching notification: ${error.message}`);
      throw error;
    }
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a notification' })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'Notification successfully updated',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Notification not found',
  })
  async update(
    @Param('id') id: number,
    @Body() updateNotificationDto: UpdateNotificationDto,
  ) {
    try {
      this.logger.log(`Updating notification with ID: ${id}`);
      return await this.notificationService.update(id, updateNotificationDto);
    } catch (error) {
      this.logger.error(`Error updating notification: ${error.message}`);
      throw error;
    }
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a notification' })
  @SwaggerApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Notification successfully deleted',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Notification not found',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: number) {
    try {
      this.logger.log(`Deleting notification with ID: ${id}`);
      await this.notificationService.remove(id);
    } catch (error) {
      this.logger.error(`Error deleting notification: ${error.message}`);
      throw error;
    }
  }
}
