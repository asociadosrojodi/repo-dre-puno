import {
  Controller,
  Get,
  UseGuards,
  HttpException,
  HttpStatus,
  Req,
  Post,
  Body,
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
import { LastReadService } from '../services/last_read.service';
import { LastReadDto } from '../dto/last_read.dto';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('last_read')
@Controller('last_read')
export class LastReadController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly lastReadService: LastReadService,
  ) {}

  @Get('findTop')
  @WithAsyncContext()
  async findTop(@Req() req: Request) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.lastReadService.findTop(currentUser.id);
      return Res.success({
        message: 'Top 5 ultimos leidos recuperados exitosamente',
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
    @Body() body: LastReadDto,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.lastReadService.set(currentUser.id, body, institution);
      return Res.success({
        message: 'Ultimo leido guardado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
