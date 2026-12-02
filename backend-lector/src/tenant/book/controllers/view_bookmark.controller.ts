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
import { ViewBookmarkService } from '../services/view_bookmark.service';
import { ViewBookmarkDto } from '../dto/view_bookmark.dto';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('view_bookmark')
@Controller('view_bookmark')
export class ViewBookmarkController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly viewBookmarkService: ViewBookmarkService,
  ) {}

  @Get('findAll/:editionId')
  async findAll(
    @Req() req: Request,
    @Param('editionId') editionId: number,
    @Query('isAssigned') isAssigned: string = 'true',
    @Institution() institution: InstitutionRequest,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.viewBookmarkService.findAll(
        currentUser.id,
        Number(editionId),
        isAssigned,
        institution,
      );
      return Res.success({
        message: 'Marcadores recuperados exitosamente',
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
    @Body() body: ViewBookmarkDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.viewBookmarkService.create(
        currentUser.id,
        body,
        institution,
        transaction,
      );
      await transaction.commit();
      return Res.success({
        message: 'Marcador guardado exitosamente',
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
      const result = await this.viewBookmarkService.delete(Number(id), transaction);
      await transaction.commit();
      return Res.success({
        message: 'Marcador eliminado exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
