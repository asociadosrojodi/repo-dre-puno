import { IsNotEmpty } from "class-validator";
import { LoginDto } from "./login.dto";
import { PartialType } from "@nestjs/swagger";

export class RegisterDto extends PartialType(LoginDto) {
  @IsNotEmpty({ message: "¡Nombre es requerido!" })
  name: string;
}
