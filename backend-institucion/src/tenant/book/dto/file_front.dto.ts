import { ApiProperty } from '@nestjs/swagger';
import { HasMimeType, IsFile, MemoryStoredFile } from 'nestjs-form-data';

export class FileFrontDto {
  @ApiProperty()
  @IsFile()
  @HasMimeType(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'], {
    message: 'El tipo de archivo debe ser JPEG, JPG,PNG o WEBP',
  })
  file: MemoryStoredFile;
}
