import { Body, Controller, Post, Get, Param, Put, Delete, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DublinCoreService } from '../services/dublin_core.service';
import { DublinCoreDto } from '../dto/dublin_core.dto';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';
import { QuoteService } from '../services/quote.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('dublin_core')
@Controller('dublin_core')
export class DublinCoreController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly dublinCoreService: DublinCoreService,
    private readonly quoteService: QuoteService
  ) { }

  @Get('findOneByEdition/:editionId')
  async findOneByEdition(@Param('editionId') editionId: number) {
    try {
      const result = await this.dublinCoreService.findOneByEdition(editionId);
      return Res.success({
        message: 'Dublin Core recuperado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  async create(@Body() body: DublinCoreDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.dublinCoreService.create(body, transaction);
      await this.quoteService.create(body.editionId, transaction)
      await transaction.commit();
      return Res.success({
        message: 'Dublin Core creado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: DublinCoreDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.dublinCoreService.update(id, body, transaction);
      await this.quoteService.deleteByEdition(result.editionId, transaction)
      await this.quoteService.create(result.editionId, transaction)
      await transaction.commit();
      return Res.success({
        message: 'Dublin Core actualizado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete('delete/:id')
  async delete(@Param('id') id: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.dublinCoreService.delete(id, transaction);
      await this.quoteService.deleteByEdition(result.editionId, transaction)
      await transaction.commit();
      return Res.success({
        message: 'Dublin Core eliminado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
