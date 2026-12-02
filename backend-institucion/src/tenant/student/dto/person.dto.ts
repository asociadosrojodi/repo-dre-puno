import { IsNotEmpty } from 'class-validator';

export class PersonDto {
  id?: number;

  @IsNotEmpty()
  dni: string;

  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  lastName: string;
}
