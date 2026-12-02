import { IsNotEmpty } from 'class-validator';

export class QuoteFormatDto {
  @IsNotEmpty({ message: "¡'format' es obligatorio!" })
  format: string;
}
