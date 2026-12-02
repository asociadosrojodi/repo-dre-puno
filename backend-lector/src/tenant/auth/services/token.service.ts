import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jwtRessetPasswordtoken } from '../constants';

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  generateTokenResetPassword(params: { name: string; email: string,document:string }) {
    const token = this.jwtService.sign(params,jwtRessetPasswordtoken);

    return token;
  }

  async checkResetPassword(token: string) {
    try {
      const data = await this.jwtService.verifyAsync<{
        name: string;
        email: string;
        document:string;
      }>(token, jwtRessetPasswordtoken);
      return {
        success: true,
        message: 'JWT_VALID',
        data: data,
      };
    } catch (err) {
      return {
        success: false,
        message: err,
        data: null,
      };
    }
  }
}
