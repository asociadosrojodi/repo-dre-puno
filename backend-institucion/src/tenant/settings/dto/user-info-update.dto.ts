import {
  IsEmail,
  IsMobilePhone,
  IsNumber,
  IsOptional,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UserInfoUpdateDto {
  @MinLength(4)
  @MaxLength(250)
  name: string;

  @IsEmail()
  email: string;

  @IsMobilePhone()
  profilePhone: string;

  // @IsOptional()
  // @MinLength(1)
  // @MaxLength(250)
  // profileBiography?: string;

  // @IsNumber()
  // profileGenderId: number;

  // @IsNumber()
  // profilePrivacyId: number;
}
