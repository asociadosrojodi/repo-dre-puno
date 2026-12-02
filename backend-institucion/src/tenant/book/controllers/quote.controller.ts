import { Controller, Get, HttpException, HttpStatus, Param, Post, Put, UseGuards } from '@nestjs/common';
import { Res } from '@/common/utils/response';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InjectConnection } from '@nestjs/sequelize';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize';
import { JwtAuthGuard } from 'src/tenant/auth/guards/auth.guard';
import { QuoteService } from '../services/quote.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('quote')
@Controller('quote')
export class QuoteController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly quoteService: QuoteService,
  ) { }

  @Get('findAllByEdition/:editionId')
  async findAllByEdition(@Param('editionId') editionId: number) {
    try {
      const result = await this.quoteService.findAllByEdition(editionId);
      return Res.success({
        message: 'Citas recuperadas exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create/:editionId')
  async create(@Param('editionId') editionId: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.quoteService.create(editionId, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Citas creadas correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('generateAll')
  async generateAll() {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.quoteService.generateAll(transaction);
      await transaction.commit();
      return Res.success({
        message: 'Citas generadas exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
