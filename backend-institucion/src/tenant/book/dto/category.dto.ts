import { IsNotEmpty } from "class-validator";

export class CategoryDto {
  @IsNotEmpty({ message: "El nombre es obligatorio" })
  name: string;
}
