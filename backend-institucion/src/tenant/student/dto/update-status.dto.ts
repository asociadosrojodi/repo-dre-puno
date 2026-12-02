import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty({ message: '¡isActive es requerido!' })
  isActive: boolean;
}
