import { ApiProperty } from '@nestjs/swagger';
import { HasMimeType, IsFile, MemoryStoredFile } from 'nestjs-form-data';

export class SettingsImagenDto {
  @ApiProperty()
  @IsFile()
  @HasMimeType(['image/jpeg', 'image/jpg', 'image/png'], {
    message: 'El tipo de archivo debe ser JPEG, JPG o PNG',
  })
  file: MemoryStoredFile;
}
