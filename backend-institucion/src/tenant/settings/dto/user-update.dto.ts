import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEmail, IsNotEmpty } from 'class-validator';

export class UserUpdateDto {
  @ApiProperty()
  @IsEmail({}, { message: '¡El correo no es válido!' })
  email: string;

  @ApiProperty()
  @IsNotEmpty({ message: '¡Nombre es requerido!' })
  name: string;

  @ApiProperty()
  @IsArray({ message: "¡'rolesId' debe ser un arreglo!" })
  @ArrayNotEmpty({ message: '¡Se requiere al menos un rol!' })
  rolesId: number[];
}
