import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class CommentDto {
  @ApiProperty()
  @IsOptional()
  @IsNotEmpty({ message: 'bookId es obligarotio' })
  @IsNumber({}, { message: 'bookId debe ser un numero' })
  bookId: number;

  @ApiProperty()
  @IsNotEmpty({ message: 'comment es obligarotio' })
  comment: number;

  @ApiProperty()
  @IsOptional()
  @IsNotEmpty({ message: 'isAssigned es obligarotio' })
  @IsBoolean({ message: 'isAssigned debe ser booleano' })
  isAssigned: boolean

  @ApiProperty()
  @IsOptional()
  @IsNumber({}, { message: 'replyId debe ser un numero' })
  replyId: number;
}
