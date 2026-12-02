import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, MinLength, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty()
  @IsEmail({}, { message: "¡El correo no es válido!" })
  email: string;

  @ApiProperty()
  @MinLength(4)
  @MaxLength(20)
  password: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  recaptchaToken: string | null;
}
