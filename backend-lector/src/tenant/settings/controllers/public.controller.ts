import { Controller, Get, HttpException, HttpStatus, Param, Query, Render } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PublicService } from '../services/public.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';
import { Res } from '@/common/utils/response';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiTags('public')
@Controller('public')
export class PublicController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly publicService: PublicService,
  ) {}

  @Get('getConfig')
  @WithAsyncContext()
  async getConfig() {
    try {
      const result = await this.publicService.getConfig();
      return Res.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
