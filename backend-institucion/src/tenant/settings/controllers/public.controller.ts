import { Controller, Get, HttpException, HttpStatus, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PublicService } from '../services/public.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';
import { Res } from '@/common/utils/response';

@ApiTags('public')
@Controller('public')
export class PublicController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly publicService: PublicService,
  ) {}

  @Get('getConfig')
  async getConfig() {
    
    try {
      const result = await this.publicService.getConfig();
      return Res.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
  @Get('check_file_exists/:editionId')
  async checkFileExists(@Param('editionId') editionId: number) {
    try {
      const result = await this.publicService.checkFileExists(editionId);
      return Res.data({ data: result });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
