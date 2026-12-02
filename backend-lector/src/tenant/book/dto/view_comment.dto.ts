import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber } from 'class-validator';

export class ViewCommentDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'editionId es obligarotio' })
  @IsNumber({}, { message: 'editionId debe ser un numero' })
  editionId: number;

  @ApiProperty()
  @IsNotEmpty({ message: 'numberPage es obligarotio' })
  @IsNumber({}, { message: 'numberPage debe ser un numero' })
  numberPage: number;

  @ApiProperty()
  @IsNotEmpty({ message: 'comment es obligarotio' })
  comment: number;

  @ApiProperty()
  @IsNotEmpty({ message: 'isAssigned es obligarotio' })
  @IsBoolean({ message: 'isAssigned debe ser booleano' })
  isAssigned: boolean
}
