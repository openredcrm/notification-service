import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { User } from '../common/entities/user.entity';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(
    createNotificationDto: CreateNotificationDto,
  ): Promise<Notification> {
    try {
      this.logger.log('Creating a new notification...', 'NotificationService');

      const recipient = await this.userRepository.findOne({
        where: { id: createNotificationDto.recipient_id },
      });

      if (!recipient) {
        throw new NotFoundException(
          `User with ID ${createNotificationDto.recipient_id} not found`,
        );
      }

      const notification = this.notificationRepository.create({
        recipient,
        message: createNotificationDto.message,
        type: createNotificationDto.type,
        status: createNotificationDto.status ?? false,
      });

      const savedNotification =
        await this.notificationRepository.save(notification);

      this.logger.log(
        `Notification created successfully: ${savedNotification.id}`,
        'NotificationService',
      );

      return savedNotification;
    } catch (error) {
      this.logger.error(
        `Error in create(): ${error.message}`,
        error.stack,
        'NotificationService',
      );
      throw error;
    }
  }

  async findAll({ page = 1, limit = 10 }): Promise<{
    data: Notification[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      this.logger.log(
        `Fetching notifications - Page: ${page}, Limit: ${limit}`,
        'NotificationService',
      );

      const [data, total] = await this.notificationRepository.findAndCount({
        take: limit,
        skip: (page - 1) * limit,
        relations: ['recipient'],
      });

      this.logger.log(
        `Notifications retrieved: ${total} records found`,
        'NotificationService',
      );

      return { data, total, page, limit };
    } catch (error) {
      this.logger.error(
        `Error in findAll(): ${error.message}`,
        error.stack,
        'NotificationService',
      );
      throw error;
    }
  }

  async findOne(id: number): Promise<Notification> {
    try {
      this.logger.log(
        `Fetching notification with ID: ${id}`,
        'NotificationService',
      );

      const notification = await this.notificationRepository.findOne({
        where: { id },
        relations: ['recipient'],
      });

      if (!notification) {
        this.logger.warn(
          `Notification with ID ${id} not found`,
          'NotificationService',
        );
        throw new NotFoundException(`Notification with ID ${id} not found`);
      }

      this.logger.log(
        `Notification found: ${notification.message}`,
        'NotificationService',
      );
      return notification;
    } catch (error) {
      this.logger.error(
        `Error in findOne(): ${error.message}`,
        error.stack,
        'NotificationService',
      );
      throw error;
    }
  }

  async update(
    id: number,
    updateNotificationDto: UpdateNotificationDto,
  ): Promise<Notification> {
    try {
      this.logger.log(
        `Updating notification with ID: ${id}`,
        'NotificationService',
      );

      const notification = await this.findOne(id);

      if (updateNotificationDto.recipient_id) {
        const recipient = await this.userRepository.findOne({
          where: { id: updateNotificationDto.recipient_id },
        });

        if (!recipient) {
          throw new NotFoundException(
            `User with ID ${updateNotificationDto.recipient_id} not found`,
          );
        }

        notification.recipient = recipient;
      }

      Object.assign(notification, updateNotificationDto);
      const updatedNotification =
        await this.notificationRepository.save(notification);

      this.logger.log(
        `Notification updated successfully: ${updatedNotification.id}`,
        'NotificationService',
      );
      return updatedNotification;
    } catch (error) {
      this.logger.error(
        `Error in update(): ${error.message}`,
        error.stack,
        'NotificationService',
      );
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    try {
      this.logger.log(
        `Deleting notification with ID: ${id}`,
        'NotificationService',
      );

      const notification = await this.findOne(id);
      await this.notificationRepository.remove(notification);

      this.logger.log(
        `Notification deleted successfully: ${id}`,
        'NotificationService',
      );
    } catch (error) {
      this.logger.error(
        `Error in remove(): ${error.message}`,
        error.stack,
        'NotificationService',
      );
      throw error;
    }
  }
}
