import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber } from 'class-validator';

export class EditionDto {
  bookId: number;

  @IsNotEmpty({ message: "¡'numberEdition' es obligatorio!" })
  @IsNumber({}, { message: "¡'numberEdition' debe ser un número!" })
  numberEdition: number;

  @IsNotEmpty({ message: "¡'isbn' es obligatorio!" })
  isbn: string;

  @IsNotEmpty({ message: "¡'editorial' es obligatorio!" })
  editorial: string;

  @IsNotEmpty({ message: "¡'numberPages' es obligatorio!" })
  @IsNumber({}, { message: "¡'numberPages' debe ser un número!" })
  numberPages: number;

  @IsArray({ message: "¡'authorsId' debe ser un arreglo!" })
  @ArrayNotEmpty({ message: '¡Se requiere al menos un autor!' })
  authorsId: number[];
}
