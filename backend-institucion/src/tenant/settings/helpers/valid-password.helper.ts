import { NotFoundException } from "@nestjs/common";

export class ValidPassword {
  static hasLowerCaseRegex = /[a-z]/;
  static hasUpperCaseRegex = /[A-Z]/;
  static hasNumberRegex = /[0-9]/;
  static hasSpecialCharRegex = /[^a-zA-Z0-9]/;
  static hasMinLengthRegex = 8;

  static passwordHasLowerCase(password: string) {
    const valid = this.hasLowerCaseRegex.test(password)
    if (!valid)
      throw new NotFoundException('La contraseña debe tener al menos una letra minúscula');
    return valid
  }
  static passwordHasUpperCase(password: string) {
    const valid =  this.hasUpperCaseRegex.test(password)
    if (!valid)
      throw new NotFoundException('La contraseña debe tener al menos una letra mayúscula');
    return valid
  }
  static passwordHasSpecialChar(password: string) {
    const valid = this.hasSpecialCharRegex.test(password)
    if (!valid)
      throw new NotFoundException('La contraseña debe tener al menos un caracter especial');
    return valid
  }
  static passwordHasNumber(password: string) {
    const valid = this.hasNumberRegex.test(password)
    if (!valid)
      throw new NotFoundException('La contraseña debe tener al menos un número');
    return valid
  }

  static passwordHasMinLength(password: string) {
    const valid = password.length >= this.hasMinLengthRegex
    if (!valid)
      throw new NotFoundException('La contraseña debe tener al menos 8 caracteres');
    return valid
  }

  static test(password: string) {
    return this.passwordHasMinLength(password) && this.passwordHasNumber(password) && this.passwordHasLowerCase(password) && this.passwordHasUpperCase(password) && this.passwordHasSpecialChar(password)
  }
  
}