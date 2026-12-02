import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, Max, Min } from 'class-validator';

export class AssessmentDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'editionId es obligarotio' })
  @IsNumber({}, { message: 'editionId debe ser un numero' })
  editionId: number;

  @ApiProperty()
  @IsNotEmpty({ message: 'assessment es obligarotio' })
  @IsNumber({}, { message: 'assessment debe ser un numero' })
  @Max(5, { message: 'assessment no puede ser mayor a 5' })
  @Min(0, { message: 'assessment no puede ser menor a 0' })
  assessment: number;

  @ApiProperty()
  @IsNotEmpty({ message: 'isAssigned es obligarotio' })
  @IsBoolean({ message: 'isAssigned debe ser booleano' })
  isAssigned: boolean
}
