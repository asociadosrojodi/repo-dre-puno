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
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { Request } from 'express';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { FavoriteService } from '../services/favorite.service';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { FavoriteDto } from '../dto/favorite.dto';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('favorite')
@Controller('favorite')
export class FavoriteController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly favoriteService: FavoriteService,
  ) {}

  @Get('findTop')
  @WithAsyncContext()
  async findTop(@Req() req: Request) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.favoriteService.findTop(currentUser.id);
      return Res.success({
        message: 'Top 5 favoritos recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findAll')
  @WithAsyncContext()
  async findAll(@Req() req: Request, @Query('page') page = '0') {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.favoriteService.findAll(currentUser.id, Number(page));
      return Res.success({
        message: 'Favoritos recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('set')
  @WithAsyncContext()
  async set(
    @Req() req: Request,
    @Institution() institution: InstitutionRequest,
    @Body() body: FavoriteDto,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.favoriteService.set(currentUser.id, body, institution);
      return Res.success({
        message: 'Favorito guardado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('remove')
  @WithAsyncContext()
  async remove(
    @Req() req: Request,
    @Institution() institution: InstitutionRequest,
    @Body() body: FavoriteDto,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.favoriteService.remove(currentUser.id, body, institution);
      return Res.success({
        message: 'Favorito removido exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
