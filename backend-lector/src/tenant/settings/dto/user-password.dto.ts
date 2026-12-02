import { ApiProperty } from '@nestjs/swagger';
import { MaxLength, MinLength } from 'class-validator';

export class UpdatePasswordDto {
  @ApiProperty()
  // @MinLength(4)
  // @MaxLength(20)
  currentPassword: string;

  @ApiProperty()
  @MinLength(8)
  @MaxLength(20)
  newPassword: string;
}
