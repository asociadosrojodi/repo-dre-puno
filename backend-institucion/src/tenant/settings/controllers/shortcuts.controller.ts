import { Body, Controller, Post, Get, Param, Put, Delete, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';
import { ShortcutsDto } from '../dto/shortcuts.dto';
import { ShortcutsService } from '../services/shortcuts.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('shortcuts')
@Controller('shortcuts')
export class ShortcutsController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly _service: ShortcutsService
  ) { }

  @Get('findAll')
  async findAll() {
    try {
      const result = await this._service.getAll();
      return Res.success({
        message: 'Accesos directos recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  async create(@Body() body: ShortcutsDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this._service.create(body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Acceso directo creado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: ShortcutsDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this._service.update(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Acceso directo actualizado correctamente',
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
      const result = await this._service.delete(id, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Acceso directo eliminado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
