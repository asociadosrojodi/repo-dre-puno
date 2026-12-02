import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Param, Query, UseGuards } from '@nestjs/common/decorators';
import { ReaderBookGuard } from '../guards/reader.guard';
import { ReaderService } from '../services/reader.service';
import { Res } from '@/common/utils/response';

@ApiBearerAuth()
@UseGuards(ReaderBookGuard)
@ApiTags('reader')
@Controller('reader')
export class ReaderController {
  constructor(private readonly reader: ReaderService) {}

  @Get('config/:editionId')
  async configBook(@Param('editionId') editionId: number) {
    const result = await this.reader.configBook(editionId);
    return Res.data(result);
  }

  @ApiQuery({ name: 'from' })
  @ApiQuery({ name: 'to' })
  @Get('book/:editionId')
  async bookPage(
    @Param('editionId') editionId: number,
    @Query('from') from: number,
    @Query('to') to: number,
  ) {
    const result = await this.reader.bookPages({ editionId, from, to });

    return Res.data(result);
  }
}
