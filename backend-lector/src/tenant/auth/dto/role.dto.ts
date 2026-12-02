import { IsNotEmpty } from 'class-validator';

export class RoleDto {
  @IsNotEmpty({ message: "¡'name' es requerido!" })
  name: string;
}
