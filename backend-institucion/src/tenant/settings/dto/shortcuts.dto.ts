import { IsNotEmpty, IsUrl, Matches } from "class-validator";

export class ShortcutsDto {
  @IsNotEmpty({ message: "El nombre es obligatorio" })
  name: string;

  @IsNotEmpty({ message: "La url es obligatorio" })
  @IsUrl({}, { message: "La URL debe tener un formato válido" })
  @Matches(/^https?:\/\//, { message: "La URL debe comenzar con http:// o https://" })
  url: string;
}
