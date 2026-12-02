import { Res } from '@/common/utils/response';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Controller, Get, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize';
import { QuoteFormatService } from '../services/quote_format.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('quote_format')
@Controller('quote_format')
export class QuoteFormatController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly quoteFormatService: QuoteFormatService
  ) { }

  @Get('findAll')
  async findAll() {
    try {
      const result = await this.quoteFormatService.findAll();
      return Res.success({
        message: 'Formatos de Citas recuperadas exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
