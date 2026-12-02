import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpException,
  HttpStatus,
  Req,
  Param,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { ViewQuoteService } from '../services/view_quote.service';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('view_quote')
@Controller('view_quote')
export class ViewQuoteController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly viewQuoteService: ViewQuoteService,
  ) {}

  @Get('findAll/:editionId')
  @WithAsyncContext()
  async findAll(
    @Param('editionId') editionId: number,
    @Query('isAssigned') isAssigned: string = 'true',
    @Institution() institution: InstitutionRequest,
  ) {
    try {
      const result = await this.viewQuoteService.findAll(
        Number(editionId),
        isAssigned,
        institution,
      );
      return Res.success({
        message: 'Citas recuperadas exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
