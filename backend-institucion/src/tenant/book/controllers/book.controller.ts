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
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BookService } from '../services/book.service';
import { BookDto } from '../dto/book.dto';
import { Op, Sequelize } from 'sequelize';
import { CategoryService } from '../services/category.service';
import { CareerService } from '../services/career.service';
import { AuthorService } from '../services/author.service';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('book')
@Controller('book')
export class BookController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly bookService: BookService,
    private readonly categoryService: CategoryService,
    private readonly careerService: CareerService,
    private readonly authorService: AuthorService,
  ) {}

  @Get('findOne/:id')
  async findOne(@Param('id') id: number) {
    try {
      const result = await this.bookService.findOne(id);
      return Res.success({
        message: 'Libro recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findAll')
  async findAll(
    @Query('page') page: string = '0',
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    try {
      const conditions = {
        search,
        categoryId: Number(categoryId),
      };
      const result = await this.bookService.findAll(Number(page), conditions);
      return Res.success({
        message: 'Libros recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findAllCCA')
  async findAllCCA() {
    try {
      const categories = await this.categoryService.getAll();
      const careers = await this.careerService.getAll();
      const authors = await this.authorService.getAll();
      return Res.success({
        message: 'Datos recuperados exitosamente',
        data: {
          categories,
          careers,
          authors,
        },
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  async create(@Body() body: BookDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.bookService.create(body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Libro creado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: BookDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.bookService.update(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Libro actualizado correctamente',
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
      const result = await this.bookService.delete(id, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Libro eliminado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findAllUnassigned/:careerId')
  async findAllUnassigned(
    @Param('careerId') careerId: number,
    @Query('page') page = 0,
    @Query('search') search: string = 'all',
    @Query('categoryId') categoryId: number = 0,
  ) {
    try {
      const result = await this.bookService.findAllUnassigned(careerId, page, search, categoryId);
      return Res.success({
        message: 'Libros no asignados recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('changeIsPrintable/:bookId')
  async changeIsPrintable(@Param('bookId') bookId: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.bookService.changeIsPrintable(bookId, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Activación/Desactivación exitosa',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
