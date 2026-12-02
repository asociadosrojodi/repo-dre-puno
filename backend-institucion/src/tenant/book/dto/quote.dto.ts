import { ArrayNotEmpty, IsArray, IsNotEmpty } from 'class-validator';

export class QuoteDto {
  @IsNotEmpty({ message: "¡'editionId' es obligatorio!" })
  editionId: number;

  @IsArray({ message: "¡'formatsId' debe ser un arreglo!" })
  @ArrayNotEmpty({ message: '¡Se requiere al menos un formato!' })
  formatsId: number[];
}
