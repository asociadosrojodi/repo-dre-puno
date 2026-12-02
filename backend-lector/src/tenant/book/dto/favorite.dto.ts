import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber } from 'class-validator';

export class FavoriteDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'bookId es obligarotio' })
  @IsNumber({}, { message: 'bookId debe ser un numero' })
  bookId: number;

  @ApiProperty()
  @IsNotEmpty({ message: 'isAssigned es obligarotio' })
  // @IsBoolean({ message: 'isAssigned debe ser booleano' })
  isAssigned: boolean
}
