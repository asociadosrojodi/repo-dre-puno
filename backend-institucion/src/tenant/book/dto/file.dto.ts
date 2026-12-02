import { ApiProperty } from '@nestjs/swagger';
import { HasMimeType, IsFile, MemoryStoredFile } from 'nestjs-form-data';

export class FileDto {
  @ApiProperty()
  @IsFile()
  @HasMimeType(['application/pdf'], {
    message: 'El tipo de archivo debe ser PDF',
  })
  file: MemoryStoredFile;
}
