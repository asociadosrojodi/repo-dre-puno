import { Controller, UseGuards, HttpException, HttpStatus, Req, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { Request } from 'express';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { CentralVisitsDto, VisitedBookDto } from '../dto/visited_book.dto';
import { VisitedBookService } from '../services/visited_book.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('visited_book')
@Controller('visited_book')
export class VisitedBookController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly visitedBookService: VisitedBookService,
  ) {}

  @Post('set')
  async set(
    @Req() req: Request,
    @Institution() institution: InstitutionRequest,
    @Body() body: VisitedBookDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.visitedBookService.set(
        currentUser.email,
        body,
        institution,
        transaction,
      );
      await transaction.commit();
      return Res.success({
        message: 'Libro visitado guardado exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
  @Post('update')
  async update(@Body() body: CentralVisitsDto) {
    console.log('body', body);
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.visitedBookService.update(body);
      await transaction.commit();
      return Res.success({
        message: 'Libro visitado guardado exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
