import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { User } from './entities/user.entity';
import { Staff } from '../staffs/entities/staff.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { AppLogger } from '../common/logging/logger.service';

@Injectable()
export class UserService {
  constructor(
    private readonly logger: AppLogger,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const { username, staffId, password, role } = createUserDto;

      this.logger.log(`Checking if staff ID exists: ${staffId}`, 'UserService');
      const staff = await this.staffRepository.findOne({
        where: { id: staffId },
      });

      if (!staff) {
        this.logger.warn(`Staff with ID ${staffId} not found`, 'UserService');
        throw new NotFoundException(`Staff with ID ${staffId} not found`);
      }

      this.logger.log(
        `Checking if username exists: ${username}`,
        'UserService',
      );
      const existingUser = await this.userRepository.findOne({
        where: { username },
      });

      if (existingUser) {
        this.logger.warn(`Username already exists: ${username}`, 'UserService');
        throw new ConflictException('Username already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = this.userRepository.create({
        // id: uuidv4(),
        staff_id: staffId,
        role: role || 'user',
        ...createUserDto,
        password: hashedPassword,
      });

      const savedUser = await this.userRepository.save(user);
      this.logger.log(
        `User created successfully: ${savedUser.id}`,
        'UserService',
      );
      return savedUser;
    } catch (error) {
      this.logger.error(
        `Error in create(): ${error.message}`,
        error.stack,
        'UserService',
      );
      throw error;
    }
  }

  async findAll({
    page = 1,
    limit = 10,
  }): Promise<{ data: User[]; total: number; page: number; limit: number }> {
    try {
      this.logger.log(
        `Fetching users - Page: ${page}, Limit: ${limit}`,
        'UserService',
      );

      const [data, total] = await this.userRepository.findAndCount({
        relations: ['staff'],
        take: limit,
        skip: (page - 1) * limit,
      });

      this.logger.log(`Users retrieved: ${total} records found`, 'UserService');

      return { data, total, page, limit };
    } catch (error) {
      this.logger.error(
        `Error in findAll(): ${error.message}`,
        error.stack,
        'UserService',
      );
      throw error;
    }
  }

  async findOne(id: string): Promise<User> {
    try {
      this.logger.log(`Searching for user with ID: ${id}`, 'UserService');

      const user = await this.userRepository.findOne({
        where: { id: parseInt(id) },
        relations: ['staff'],
      });

      if (!user) {
        this.logger.warn(`User with ID ${id} not found`, 'UserService');
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      this.logger.log(`User found: ${user.username}`, 'UserService');
      return user;
    } catch (error) {
      this.logger.error(
        `Error in findOne(): ${error.message}`,
        error.stack,
        'UserService',
      );
      throw error;
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    try {
      this.logger.log(`Updating user with ID: ${id}`, 'UserService');

      const user = await this.findOne(id);

      if (updateUserDto.password) {
        this.logger.log(
          `Hashing new password for user ID: ${id}`,
          'UserService',
        );
        updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
      }

      Object.assign(user, updateUserDto);
      const updatedUser = await this.userRepository.save(user);

      this.logger.log(
        `User updated successfully: ${updatedUser.id}`,
        'UserService',
      );
      return updatedUser;
    } catch (error) {
      this.logger.error(
        `Error in update(): ${error.message}`,
        error.stack,
        'UserService',
      );
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      this.logger.log(`Deleting user with ID: ${id}`, 'UserService');

      const user = await this.findOne(id);
      await this.userRepository.remove(user);

      this.logger.log(`User deleted successfully: ${id}`, 'UserService');
    } catch (error) {
      this.logger.error(
        `Error in remove(): ${error.message}`,
        error.stack,
        'UserService',
      );
      throw error;
    }
  }
}
