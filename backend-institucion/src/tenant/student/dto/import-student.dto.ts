import { HasMimeType, IsFile, MemoryStoredFile } from 'nestjs-form-data';

export class ImportStudentDto {
  @IsFile()
  @HasMimeType([
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
  ])
  file: MemoryStoredFile;
}
