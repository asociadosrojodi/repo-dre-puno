import { Res as Response } from '@/common/utils/response';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import {
  Body,
  Controller,
  Get,
  Header,
  HttpException,
  HttpStatus,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DownloadRequest, HomeDetailsRequest, HomeMoreRequest } from '../models/dashboard.model';
import { DashboardDetailsService } from '../services/dashboard-details.service';
import { DashboardDownloadService } from '../services/dashboard-download.service';
import { DashboardService } from '../services/dashboard.service';
import { DashboardMoreService } from '../services/dashboard-more.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(
    private _dashboardService: DashboardService,
    private _dashboardMoreService: DashboardMoreService,
    private _dashboardDetailsService: DashboardDetailsService,
    private _dashboardDownloadService: DashboardDownloadService,
  ) {}

  @Get('home')
  async home(@Query('type') type: string) {
    try {
      const response = await this._dashboardService.home(type);
      return Response.data(response);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('home-more')
  async homeMore(@Body() body: HomeMoreRequest) {
    try {
      const response = await this._dashboardMoreService.homeMore(body);
      return Response.data(response);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('home-details')
  async homeDetails(
    @Body() body: HomeDetailsRequest
  ) {
    try {
      const response = await this._dashboardDetailsService.homeDetails(body);
      return Response.data(response);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('download')
  @Header('Content-Type', 'text/xlsx')
  async download(
    @Res() res: Response,
    @Body() body: DownloadRequest
  ) {
    return await this._dashboardDownloadService.download(res, body);
  }
}
