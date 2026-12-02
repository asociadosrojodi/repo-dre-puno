import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Res as resp,
  Put,
  Delete,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { EditionService } from '../services/edition.service';
import { EditionDto } from '../dto/edition.dto';
import { Res } from '@/common/utils/response';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';
import { Response } from '@nestjs/common/decorators';
import { Response as rsp } from 'express';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('edition')
@Controller('edition')
export class EditionController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly editionService: EditionService,
  ) {}

  @Get('findOne/:id')
  async findOne(@Param('id') id: number) {
    try {
      const result = await this.editionService.findOne(id);
      return Res.success({
        message: 'Edición recuperada exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  async create(@Body() body: EditionDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.editionService.create(body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Edición creada correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: EditionDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.editionService.update(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Edición actualizada correctamente',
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
      const result = await this.editionService.delete(id, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Edición eliminada correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('valid-isbn/:isbn')
  async validISBN(@Param('isbn') isbn: string) {
    const result = await this.editionService.validISBN(isbn);
    return Res.data(result);
  }

  @Get('download-book/:editionId')
async download(
  @Param('editionId') editionId: number,
  @resp() res: rsp
) {
  await this.editionService.downloadBookStream(editionId, res); // 🧐 Agregar exception
}
  
}
