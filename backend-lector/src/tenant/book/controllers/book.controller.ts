import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpException,
  HttpStatus,
  Param,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BookService } from '../services/book.service';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { ConfigBookService } from '../services/config-book.service';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { Request } from 'express';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';

@ApiTags('book')
@Controller('book')
export class BookController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly _bookService: BookService,
    private readonly configBookService: ConfigBookService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('findAll')
  @WithAsyncContext()
  /*
    Listar todos los libros buscados 👍
  */
  async findAll(
    @Query('page') page = '0',
    @Query('search') search = null,
    @Query('categoryId') categoryId = null,
    @Query('isAssigned') isAssigned = null,
    @Query('careerId') careerId = null,
    @Query('topRating') topRating = null,
    @Query('isListView') isListView = null,
    @Institution() institution: InstitutionRequest,
  ) {
    try {
      if (categoryId && !isAssigned) {
        throw new Error('El parámetro isAssigned es requerido');
      }
      const result = await this._bookService.findAll({
        page: Number(page),
        search,
        categoryId: categoryId ? Number(categoryId) : null,
        isAssigned: isAssigned ? (isAssigned === '1' ? true : false) : null,
        careerId: careerId ? Number(careerId) : null,
        topRating: topRating === 'true' ? true : false,
        institutionId: institution.id,
        isListView: isListView === 'true' ? true : false,
      });
      return Res.success({
        message: 'Libros recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('findOne/:id')
  @WithAsyncContext()
  async findOne(
    @Param('id') id: number,
    @Query('isAssigned') isAssigned: string = 'true',
    @Req() req: Request,
    @Institution() institution: InstitutionRequest,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this._bookService.findOne(
        Number(id),
        isAssigned,
        currentUser.id,
        institution,
      );
      return Res.success({
        message: 'Libro recuperado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('findAllCC')
  @WithAsyncContext()
  /*
    Listar categorias y carreras 👍
  */
  async findAllCC() {
    try {
      const result = await this.configBookService.findAllCC();
      return Res.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
