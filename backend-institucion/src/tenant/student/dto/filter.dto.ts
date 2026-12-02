import { IsOptional } from 'class-validator';
import { SemanticSearchDto } from '@/common/utils/semantic-search/dto';

export class StudentFilterDto extends SemanticSearchDto {
  @IsOptional()
  filters: {
    search: string;
    career: number;
  };
}
