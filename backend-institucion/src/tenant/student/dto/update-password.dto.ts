import { ApiProperty } from '@nestjs/swagger';
import { MaxLength, MinLength } from 'class-validator';

export class UpdatePasswordDto {
  @ApiProperty()
  @MaxLength(20)
  password: string;
}
