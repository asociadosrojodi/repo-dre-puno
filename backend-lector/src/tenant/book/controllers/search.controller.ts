import { Controller, Get, HttpException, HttpStatus, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Res } from '@/common/utils/response';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InjectConnection } from '@nestjs/sequelize';
import { BookContentService } from '../services/book-content.service';
import { Sequelize } from 'sequelize-typescript';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(
    private readonly bookContentService: BookContentService,
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
  ) { }

  @Get('allExtractionText/:editionId/:isAssigned')
  @WithAsyncContext()
  async allExtractionText(
    @Param('editionId') editionId: number
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.bookContentService.allExtractionText(editionId);
      await transaction.commit();
      return Res.success({
        message: 'Busqueda completada exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
