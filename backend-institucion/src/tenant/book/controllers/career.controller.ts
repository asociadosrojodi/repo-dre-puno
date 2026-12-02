import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Res } from '@/common/utils/response';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BooksIdDto } from '../dto/books_id.dto';
import { CareerDto } from '../dto/career.dto';
import { CareerService } from '../services/career.service';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('career')
@Controller('career')
export class CareerController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly careerService: CareerService,
  ) {}

  @Get('findAll')
  async findAll(@Query('page') page: number = 0, @Query('search') search: string = 'all') {
    try {
      const result = await this.careerService.findAll(page, search);
      return Res.success({
        message: 'Carreras recuperadas exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findOne/:id')
  async findOne(
    @Param('id') id: number,
    @Query('page') page: number = 0,
    @Query('search') search: string = 'all',
    @Query('categoryId') categoryId: number = 0,
  ) {
    try {
      const result = await this.careerService.findOne(id, page, search, categoryId);
      return Res.success({
        message: 'Carrera recuperada exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  async create(@Body() body: CareerDto) {
    try {
      const result = await this.careerService.create(body);
      return Res.success({
        message: 'Carrera creada correctamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: CareerDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.careerService.update(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Carrera actualizada correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete('delete/:id')
  async delete(@Param('id') id: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.careerService.delete(id, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Carrera eliminada correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('assignBooks/:id')
  async assignedBooks(@Param('id') id: number, @Body() body: BooksIdDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.careerService.assignBooks(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Libros asignados correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('unassignBooks/:id')
  async unassignBooks(@Param('id') id: number, @Body() body: BooksIdDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.careerService.unassignBooks(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Libros quitados correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('getAll')
  async getAll() {
    try {
      const result = await this.careerService.getAll();
      return Res.success({
        message: 'Carreras recuperadas exitosamente',
        data: { careers: result },
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
