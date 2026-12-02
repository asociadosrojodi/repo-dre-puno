import {
  Controller,
  UseGuards,
  Get,
  Query,
  Res,
  Header,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/auth.guard';
import { Res as Response } from '../../shared/utils/response';
import { ReportBookService } from '../services/report-book.service';
import { Body, Post } from '@nestjs/common/decorators';
import { ReportDto } from '../dto/report.dto';
import { DownloadBooksByPeriodReport, DownloadGeneralReportFilter, DownloadStudentsReportFilter, FilterStudentsReport, GeneralReportFilter } from '../models';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('reports')
@Controller('reports')
export class ReportController {
  constructor(private reportBookService: ReportBookService) {}

  @Post('all-books')
  async reportAllBooks(@Body() body : GeneralReportFilter) {
    try {
      const result = await this.reportBookService.reportAllBooks(body);
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
  @Post('download-general-report')
  @Header('Content-Type', 'text/xlsx')
  async download(@Body() body :DownloadGeneralReportFilter, @Res() res: Response) {

    return await this.reportBookService.downloadGeneralReport(res, body);
  }
  @Post('all-students')
  async reportAllStudents(@Body() body : FilterStudentsReport) {
    try {
      const result = await this.reportBookService.reportAllStudents(body);
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('download-students')
  @Header('Content-Type', 'text/xlsx')
  async downloadStudents(@Body() body :DownloadStudentsReportFilter, @Res() res: Response) {
    return await this.reportBookService.downloadStudents(res, body);
  }

  @Get('all-books-pdf')
  async reportAllBooksByPdf(@Query('source') source: string, @Query('career') career?: string) {
    try {
      const careerId = career ? Number(career) : undefined;
      const result = await this.reportBookService.reportAllBooksByPdf(Number(source), careerId);
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('books-by-period')
  async booksByPeriod(@Query('page') page: string) {
    try {
      const pageNumber = Number(page);

      const result = await this.reportBookService.booksByPeriod(pageNumber);
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('books-by-period-detail')
  async booksByPeriodDetail(
    @Query('initDate') initDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
  ) {
    try {
      const result = await this.reportBookService.booksByPeriodDetail(
        page,
        initDate,
        endDate,
      );
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('all-readerships-institute')
  async readershipByInstitute(
    @Query('page') page: number
  ) {
    try {
      const pageNumber = Number(page);

      const result = await this.reportBookService.readershipByInstitute(pageNumber);
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('access-report')
  async accessReport(
    @Query('page') page: number,
    @Query('career') careerId?: string,
  ) {
    try {
      const pageNumber = Number(page);

      const result = await this.reportBookService.accessReport(pageNumber, careerId);
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('inactivity-report')
  async inactivityReport(
    @Query('page') page: string,
    @Query('career') careerId?: string,
  ) {
    try {
      const pageNumber = Number(page);

      const result = await this.reportBookService.inactivityReport(
        pageNumber,
        careerId,
      );
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
  @Post('report-reading-time')
  async reportReadingTime(
    @Body() body : FilterStudentsReport
  ) {
    try {
      const result = await this.reportBookService.reportReadingTime(body);
      return Response.data(result);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
  @Post('download-report')
  @Header('Content-Type', 'text/xlsx')
  async downloadReport(
    @Res() res: Response,
    @Body() data: ReportDto,
  ) {
    return await this.reportBookService.downloadReport(res, data);
  }
  @Post('download-books-by-period-report')
  @Header('Content-Type', 'text/xlsx')
  async downloadBooksByPeriodReport(@Res() res: Response, @Body() data: DownloadBooksByPeriodReport) {
    return await this.reportBookService.downloadBooksByPeriodReport(res, data);
  }

  @Post('download-time-read-report')
  @Header('Content-Type', 'text/xlsx')
  async downloadTimeReadReport(@Res() res: Response, @Body() data: DownloadStudentsReportFilter) {
    return await this.reportBookService.downloadTimeReadReport(res, data);
  }
}
