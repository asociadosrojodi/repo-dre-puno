import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { PersonDto } from './person.dto';

export class StudentDto extends PartialType(PersonDto) {
  @IsNotEmpty()
  careerId: number;
  @IsNotEmpty()
  email: string;
}
