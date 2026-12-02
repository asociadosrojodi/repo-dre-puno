import { IsNotEmpty } from "class-validator";

export class AuthorDto {
  @IsNotEmpty({ message: "¡El nombre es obligatorio!" })
  name: string;

  @IsNotEmpty({ message: "¡El apellido es obligatorio!" })
  lastname: string;
}
