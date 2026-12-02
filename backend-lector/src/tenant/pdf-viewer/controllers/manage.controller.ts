import { Res } from '@/common/utils/response';
import { Institution } from '@/config/decorators/tenant';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InstitutionRequest } from '@/config/request.model';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Controller, UseGuards } from '@nestjs/common';
import { Body, Headers, Post } from '@nestjs/common/decorators';
import { InjectConnection } from '@nestjs/sequelize';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize-typescript';
import { PdfViewerService } from '../services/pdf-viewer.service';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('pdf-viewer')
@Controller('pdf-viewer')
export class PdfViewerController {
  constructor(
    private readonly pdfViewerService: PdfViewerService,
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
  ) {}

  @Post('read')
  @WithAsyncContext()
  async read(
    @Headers('Authorization') jwtToken: string,
    @Institution() institution: InstitutionRequest,
    @Body() data: { token: string },
  ) {
    const result = await this.pdfViewerService.readFile(jwtToken, data.token, institution);

    return Res.data(result);
  }
}
