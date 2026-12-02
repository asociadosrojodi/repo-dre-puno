import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray } from 'class-validator';

export class AssignRolesDto {
  @ApiProperty()
  @IsArray({ message: "¡'rolesId' debe ser un arreglo!" })
  @ArrayNotEmpty({ message: '¡Se requiere al menos un rol!' })
  rolesId: number[];
}
