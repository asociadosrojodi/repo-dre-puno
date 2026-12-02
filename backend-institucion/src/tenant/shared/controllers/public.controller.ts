import { Controller, Get, HttpException, Param, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PublicService } from '../services/public.service';
import { Res } from '@/common/utils/response';

@ApiTags('public')
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('check_file_exists/:editionId')
  async checkFileExists(@Param('editionId') editionId: number) {
    try {
      const result = await this.publicService.checkFileExists(editionId);
      return Res.data({ data: result });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
