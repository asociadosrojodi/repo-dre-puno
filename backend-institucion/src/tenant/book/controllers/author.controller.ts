import { Body, Controller, Post, Param, Put, Delete, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthorService } from '../services/author.service';
import { AuthorDto } from '../dto/author.dto';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('author')
@Controller('author')
export class AuthorController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly authorService: AuthorService
  ) { }

  @Post('create')
  async create(@Body() body: AuthorDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.authorService.create(body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Autor creado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: AuthorDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.authorService.update(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Autor actualizado correctamente',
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
      const result = await this.authorService.delete(id, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Autor eliminado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
