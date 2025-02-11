import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse as SwaggerApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { StaffsService } from './staffs.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '../auth/enums/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Query } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { HttpCode } from '@nestjs/common';
import { ApiResponse } from '../common/helpers/response.helper';

@ApiTags('Staff')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('staffs')
export class StaffsController {
  private readonly logger = new Logger(StaffsController.name);

  constructor(private readonly staffService: StaffsService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new staff member' })
  @SwaggerApiResponse({
    status: HttpStatus.CREATED,
    description: 'Staff member successfully created',
  })
  @SwaggerApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email or National ID already exists',
  })
  async create(@Body() createStaffDto: CreateStaffDto) {
    try {
      this.logger.log('Creating a new staff member...');
      const staff = await this.staffService.create(createStaffDto);

      return ApiResponse.created('Staff created successfully', {
        id: staff.id,
        first_name: staff.first_name,
        last_name: staff.last_name,
        email: staff.email,
        created_at: staff.created_at,
      });
    } catch (error) {
      this.logger.error(`Error creating staff: ${error.message}`);
      throw error;
    }
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get paginated staff list' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @SwaggerApiResponse({ status: HttpStatus.OK, description: 'List of staff' })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    try {
      this.logger.log(`Fetching staff - Page: ${page}, Limit: ${limit}`);
      const { data, total } = await this.staffService.findAll({ page, limit });

      return ApiResponse.success('Staff retrieved successfully', {
        staff: data.map((staff) => ({
          id: staff.id,
          first_name: staff.first_name,
          last_name: staff.last_name,
          email: staff.email,
          created_at: staff.created_at,
        })),
        total,
        page,
        limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching staff: ${error.message}`);
      throw error;
    }
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get staff by ID' })
  @SwaggerApiResponse({ status: HttpStatus.OK, description: 'Staff found' })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Staff not found',
  })
  async findOne(@Param('id') id: string) {
    try {
      this.logger.log(`Fetching staff with ID: ${id}`);
      return await this.staffService.findOne(id);
    } catch (error) {
      this.logger.error(`Error fetching staff: ${error.message}`);
      throw error;
    }
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a staff member' })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'Staff member successfully updated',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Staff member not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updateStaffDto: UpdateStaffDto,
  ) {
    try {
      this.logger.log(`Updating staff with ID: ${id}`);
      return await this.staffService.update(id, updateStaffDto);
    } catch (error) {
      this.logger.error(`Error updating staff: ${error.message}`);
      throw error;
    }
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a staff member' })
  @SwaggerApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Staff member successfully deleted',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Staff member not found',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    try {
      this.logger.log(`Deleting staff with ID: ${id}`);
      await this.staffService.remove(id);
    } catch (error) {
      this.logger.error(`Error deleting staff: ${error.message}`);
      throw error;
    }
  }
}
