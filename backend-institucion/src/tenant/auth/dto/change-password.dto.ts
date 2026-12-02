import { LoginDto } from './login.dto';
import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class ChangePasswordDto extends PartialType(LoginDto) {
  @IsNotEmpty()
  token: string;
}
