import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { IsNotEmpty } from 'class-validator';
import { SortOrderType } from './types';

export class PaginationDto {
  @IsNotEmpty({ message: "¡'limit' es obligatorio!" })
  limit: number;

  @IsNotEmpty({ message: "¡'page' es obligatorio!" })
  page: number | string;
}

export class SortDto {
  value: string;
  order: SortOrderType;
}

export class SemanticSearchDto {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => PaginationDto)
  pagination: PaginationDto;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Array<SortDto>)
  sorts: Array<SortDto>;
}
