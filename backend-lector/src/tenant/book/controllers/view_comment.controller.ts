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
import { ViewCommentService } from '../services/view_comment.service';
import { ViewCommentDto } from '../dto/view_comment.dto';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('view_comment')
@Controller('view_comment')
export class ViewCommentController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly viewCommentService: ViewCommentService,
  ) {}

  @Get('findAllByPage/:editionId')
  @WithAsyncContext()
  async findAllByPage(
    @Req() req: Request,
    @Param('editionId') editionId: number,
    @Query('numberPage') numberPage: string,
    @Query('isAssigned') isAssigned: string = 'true',
    @Institution() institution: InstitutionRequest,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.viewCommentService.findAllByPage(
        currentUser.id,
        Number(editionId),
        numberPage,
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

  @Get('findAllByEdition/:editionId')
  @WithAsyncContext()
  async findAllByEdition(
    @Req() req: Request,
    @Param('editionId') editionId: number,
    @Query('isAssigned') isAssigned: string = 'true',
    @Institution() institution: InstitutionRequest,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.viewCommentService.findAllByEdition(
        currentUser.id,
        Number(editionId),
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
    @Body() body: ViewCommentDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.viewCommentService.create(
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

  @Delete('delete/:id')
  @WithAsyncContext()
  async delete(@Param('id') id: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.viewCommentService.delete(Number(id), transaction);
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

  @Delete('deleteByPage/:editionId')
  @WithAsyncContext()
  async deleteByPage(
    @Req() req: Request,
    @Param('editionId') editionId: number,
    @Query('numberPage') numberPage: string,
    @Query('isAssigned') isAssigned: string = 'true',
    @Institution() institution: InstitutionRequest,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.viewCommentService.deleteByPage(
        currentUser.id,
        Number(editionId),
        numberPage,
        isAssigned,
        institution,
        transaction,
      );
      await transaction.commit();
      return Res.success({
        message: 'Comentarios eliminados exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
