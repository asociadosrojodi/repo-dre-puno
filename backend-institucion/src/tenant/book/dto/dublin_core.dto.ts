import { IsNotEmpty, IsNumber } from 'class-validator';

export class DublinCoreDto {
  editionId: number;

  @IsNotEmpty({ message: "¡'title' es obligatorio!" })
  title: string;

  keywords: string;

  @IsNotEmpty({ message: "¡'description' es obligatorio!" })
  description: string;

  @IsNotEmpty({ message: "¡'source' es obligatorio!" })
  source: string;

  @IsNotEmpty({ message: "¡'language' es obligatorio!" })
  language: string;

  relation: string;

  coverage: string;

  @IsNotEmpty({ message: "¡'date' es obligatorio!" })
  date: string;

  resourceType: string;

  format: string;

  idResource: number;

  creator: string;

  editor: string;

  collaborator: string;

  rights: string;
}
