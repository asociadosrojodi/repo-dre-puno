import { HasMimeType, IsFile, MemoryStoredFile } from 'nestjs-form-data';

export class ImageUpdateDto {
  @IsFile()
  @HasMimeType(['image/jpeg', 'image/png'])
  file: MemoryStoredFile;
}
