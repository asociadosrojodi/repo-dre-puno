import { ArrayNotEmpty, IsArray } from 'class-validator';

export class BooksIdDto {
  @IsArray({ message: "¡'booksId' debe ser un arreglo!" })
  @ArrayNotEmpty({ message: '¡Se requiere al menos un libro!' })
  booksId: number[];
}
