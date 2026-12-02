import { Type } from 'class-transformer';
import { IsNotEmpty, ValidateNested } from 'class-validator';
import { EditionDto } from './edition.dto';

export class BookDto {
  @IsNotEmpty({ message: "¡'title' es obligatorio!" })
  title: string;

  @IsNotEmpty({ message: "¡'categoryId' es obligatorio!" })
  categoryId: number;

  careersId: number[];

  @ValidateNested()
  @Type(() => EditionDto)
  edition: EditionDto;
}
