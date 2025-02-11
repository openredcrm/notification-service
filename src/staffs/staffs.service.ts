import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Staff } from './entities/staff.entity';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { v4 as uuidv4 } from 'uuid';
import { AppLogger } from '../common/logging/logger.service';

@Injectable()
export class StaffsService {
  constructor(
    private readonly logger: AppLogger,
    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,
  ) {}

  async create(createStaffDto: CreateStaffDto): Promise<Staff> {
    try {
      const { email } = createStaffDto;

      this.logger.log(
        `Checking if staff with email or national ID already exists`,
        'StaffService',
      );
      const existingStaff = await this.staffRepository.findOne({
        where: [{ email }],
      });

      if (existingStaff) {
        this.logger.warn(
          `Staff with the same email or national ID exists`,
          'StaffService',
        );
        throw new ConflictException('Email or National ID already exists');
      }

      const staff = this.staffRepository.create({
        id: uuidv4(),
        uuid: uuidv4(),
        ...createStaffDto,
      });

      const savedStaff = await this.staffRepository.save(staff);
      this.logger.log(
        `Staff created successfully: ${savedStaff.id}`,
        'StaffService',
      );
      return savedStaff;
    } catch (error) {
      this.logger.error(
        `Error in create(): ${error.message}`,
        error.stack,
        'StaffService',
      );
      throw error;
    }
  }

  async findAll({
    page = 1,
    limit = 10,
  }): Promise<{ data: Staff[]; total: number; page: number; limit: number }> {
    try {
      this.logger.log(
        `Fetching staff - Page: ${page}, Limit: ${limit}`,
        'StaffService',
      );

      const [data, total] = await this.staffRepository.findAndCount({
        take: limit,
        skip: (page - 1) * limit,
      });

      this.logger.log(
        `Staff retrieved: ${total} records found`,
        'StaffService',
      );

      return { data, total, page, limit };
    } catch (error) {
      this.logger.error(
        `Error in findAll(): ${error.message}`,
        error.stack,
        'StaffService',
      );
      throw error;
    }
  }

  async findOne(id: string): Promise<Staff> {
    try {
      this.logger.log(`Searching for staff with ID: ${id}`, 'StaffService');

      const staff = await this.staffRepository.findOne({ where: { id } });

      if (!staff) {
        this.logger.warn(`Staff with ID ${id} not found`, 'StaffService');
        throw new NotFoundException(`Staff with ID ${id} not found`);
      }

      this.logger.log(
        `Staff found: ${staff.first_name} ${staff.last_name}`,
        'StaffService',
      );
      return staff;
    } catch (error) {
      this.logger.error(
        `Error in findOne(): ${error.message}`,
        error.stack,
        'StaffService',
      );
      throw error;
    }
  }

  async update(id: string, updateStaffDto: UpdateStaffDto): Promise<Staff> {
    try {
      this.logger.log(`Updating staff with ID: ${id}`, 'StaffService');

      const staff = await this.findOne(id);

      Object.assign(staff, updateStaffDto);
      const updatedStaff = await this.staffRepository.save(staff);

      this.logger.log(
        `Staff updated successfully: ${updatedStaff.id}`,
        'StaffService',
      );
      return updatedStaff;
    } catch (error) {
      this.logger.error(
        `Error in update(): ${error.message}`,
        error.stack,
        'StaffService',
      );
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      this.logger.log(`Deleting staff with ID: ${id}`, 'StaffService');

      const staff = await this.findOne(id);
      await this.staffRepository.remove(staff);

      this.logger.log(`Staff deleted successfully: ${id}`, 'StaffService');
    } catch (error) {
      this.logger.error(
        `Error in remove(): ${error.message}`,
        error.stack,
        'StaffService',
      );
      throw error;
    }
  }
}
