import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
  constructor(private jwtService: JwtService) {}

  generateTokenResetPassword(params: { name: string; email: string }) {
    const token = this.jwtService.sign(params, {
      secret: 'RESET_PASSWORD_CHAT',
      expiresIn: '300s',
    });

    return token;
  }

  async checkResetPassword(token: string) {
    try {
      const data = await this.jwtService.verifyAsync<{
        name: string;
        email: string;
      }>(token, {
        secret: 'RESET_PASSWORD_CHAT',
      });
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
