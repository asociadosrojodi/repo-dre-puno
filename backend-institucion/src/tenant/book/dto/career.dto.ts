import { IsNotEmpty } from "class-validator";

export class CareerDto {
  @IsNotEmpty({ message: "El nombre es obligatorio" })
  name: string;
}
