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
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '../auth/enums/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Query } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { HttpCode } from '@nestjs/common';
import { ApiResponse } from '../common/helpers/response.helper';

@ApiTags('Users')
@ApiBearerAuth()
// @UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UserController {
  private readonly logger = new Logger(UserController.name);

  constructor(private readonly userService: UserService) {}

  @Post()
  // @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new user' })
  @SwaggerApiResponse({
    status: HttpStatus.CREATED,
    description: 'User successfully created',
  })
  @SwaggerApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Username already exists',
  })
  async create(@Body() createUserDto: CreateUserDto) {
    try {
      this.logger.log('Creating a new user...');
      const user = await this.userService.create(createUserDto);

      return ApiResponse.created('User created successfully', {
        id: user.id,
        username: user.username,
        role: user.role,
        created_at: user.created_at,
      });
    } catch (error) {
      this.logger.error(`Error creating user: ${error.message}`);
      throw error;
    }
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get paginated users list' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @SwaggerApiResponse({ status: HttpStatus.OK, description: 'List of users' })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    try {
      this.logger.log(`Fetching users - Page: ${page}, Limit: ${limit}`);
      const { data, total } = await this.userService.findAll({ page, limit });

      return ApiResponse.success('Users retrieved successfully', {
        users: data.map((user) => ({
          id: user.id,
          username: user.username,
          role: user.role,
          created_at: user.created_at,
        })),
        total,
        page,
        limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching users: ${error.message}`);
      throw error;
    }
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get user by ID' })
  @SwaggerApiResponse({ status: HttpStatus.OK, description: 'User found' })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  async findOne(@Param('id') id: string) {
    try {
      this.logger.log(`Fetching user with ID: ${id}`);
      return await this.userService.findOne(id);
    } catch (error) {
      this.logger.error(`Error fetching user: ${error.message}`);
      throw error;
    }
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a user' })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'User successfully updated',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    try {
      this.logger.log(`Updating user with ID: ${id}`);
      return await this.userService.update(id, updateUserDto);
    } catch (error) {
      this.logger.error(`Error updating user: ${error.message}`);
      throw error;
    }
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a user' })
  @SwaggerApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'User successfully deleted',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    try {
      this.logger.log(`Deleting user with ID: ${id}`);
      await this.userService.remove(id);
    } catch (error) {
      this.logger.error(`Error deleting user: ${error.message}`);
      throw error;
    }
  }
}
