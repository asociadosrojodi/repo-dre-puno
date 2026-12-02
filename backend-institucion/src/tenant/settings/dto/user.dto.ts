import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEmail, IsMobilePhone, IsNotEmpty, MaxLength, MinLength, IsOptional } from 'class-validator';

export class UserDto {
  @ApiProperty()
  @IsEmail({}, { message: "¡El correo no es válido!" })
  email: string;

  @ApiProperty()
  @IsNotEmpty({ message: "¡Nombre es requerido!" })
  name: string;

  @ApiProperty()
  @MinLength(4)
  @MaxLength(20)
  password: string;

  @ApiProperty()
  @IsOptional()
  @IsMobilePhone()
  phone: string;

  @ApiProperty()
  @IsArray({ message: "¡'rolesId' debe ser un arreglo!" })
  @ArrayNotEmpty({ message: '¡Se requiere al menos un rol!' })
  rolesId: number[];
}
