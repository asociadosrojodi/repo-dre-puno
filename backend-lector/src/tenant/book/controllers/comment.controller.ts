import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpException,
  HttpStatus,
  Req,
  Param,
  Post,
  Body,
  Put,
  Delete,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { Request } from 'express';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { CommentService } from '../services/comment.service';
import { CommentDto } from '../dto/comment.dto';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('comment')
@Controller('comment')
export class CommentController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly commentService: CommentService,
  ) {}

  @Get('findAll/:bookId')
  @WithAsyncContext()
  async findAll(
    @Param('bookId') bookId: number,
    @Query('page') page: number = 0,
    @Query('isAssigned') isAssigned: string = 'false',
    @Institution() institution: InstitutionRequest,
  ) {
    try {
      const result = await this.commentService.findAll(
        Number(page),
        Number(bookId),
        isAssigned,
        institution,
      );
      return Res.success({
        message: 'Comentarios recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  @WithAsyncContext()
  async create(
    @Req() req: Request,
    @Institution() institution: InstitutionRequest,
    @Body() body: CommentDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.commentService.create(
        currentUser.id,
        body,
        institution,
        transaction,
      );
      await transaction.commit();
      return Res.success({
        message: 'Comentario guardado exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('reply')
  async reply(
    @Req() req: Request,
    @Institution() institution: InstitutionRequest,
    @Body() body: CommentDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.commentService.reply(
        currentUser.id,
        body,
        institution,
        transaction,
      );
      await transaction.commit();
      return Res.success({
        message: 'Respuesta guardada exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  @WithAsyncContext()
  async update(@Param('id') id: number, @Body() body: CommentDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.commentService.update(Number(id), body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Comentario actualizado exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete('delete/:id')
  @WithAsyncContext()
  async delete(@Param('id') id: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.commentService.delete(Number(id), transaction);
      await transaction.commit();
      return Res.success({
        message: 'Comentario eliminado exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
