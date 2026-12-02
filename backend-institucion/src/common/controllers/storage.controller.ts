import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Response } from '@nestjs/common/decorators';
import { StorageService } from '../services/storage.service';

@ApiBearerAuth()
@ApiTags('storage')
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Get('getFile?')
  async getPublicFile(@Query('url') url: string, @Response() res) {
    const result = await this.storageService.getFile(url);
    return res.end(result);
  }
}
