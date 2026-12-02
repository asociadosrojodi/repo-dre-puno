import { Controller, Get, HttpException, HttpStatus, Param, Query, Render } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Res } from '@/common/utils/response';
import { SupportService } from '../services/support.service';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiTags('support')
@Controller('support')
export class SupportController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly supportService: SupportService,
  ) {}

  @Get('getEmails')
  @WithAsyncContext()
  async getEmails() {
    try {
      const result = await this.supportService.getEmails();
      return Res.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
