import { Body, Controller, Post, Get, Param, Put, Delete, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CategoryService } from '../services/category.service';
import { CategoryDto } from '../dto/category.dto';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('category')
@Controller('category')
export class CategoryController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly categoryService: CategoryService
  ) { }

  @Get('findAll')
  async findAll(
    @Query('page') page: number = 0,
    @Query('search') search: string = 'all'
  ) {
    try {
      const result = await this.categoryService.findAll(page, search);
      return Res.success({
        message: 'Categorias recuperadas exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
  @Get('report/all')
  async reportAll() {
    try {
      const result = await this.categoryService.reportAll();
      return Res.success({
        message: 'Categorias recuperadas exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findOne/:id?')
  async findOne(
    @Param('id') id: number,
    @Query('page') page = 0
  ) {
    try {
      const result = await this.categoryService.findOne(id, page);
      return Res.success({
        message: 'Categoria recuperada exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  async create(@Body() body: CategoryDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.categoryService.create(body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Categoria creada correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: CategoryDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.categoryService.update(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Categoria actualizada correctamente',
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
      const result = await this.categoryService.delete(id, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Categoria eliminada correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
