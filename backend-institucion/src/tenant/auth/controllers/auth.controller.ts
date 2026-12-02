import { Body, Controller, Post, Put, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LoginDto } from '../dto/login.dto';
import { AuthService } from '../services/auth.service';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { Res } from '@/common/utils/response';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: LoginDto) {
    const result = await this.authService.login(body);
    return Res.data(result);
  }

  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    await this.authService.resetPassword(body);
    return Res.success({
      message: 'Password change request successfully completed',
      data: null,
    });
  }

  @Post('verify-reset-token')
  async checkResetPassword(@Body() body: { token: string }) {
    const result = await this.authService.checkResetPassword(body.token);
    return Res.data(result);
  }

  @Put('change-password')
  async changePassword(@Body() body: ChangePasswordDto) {
    await this.authService.changePassword(body);
    return Res.success({
      message: 'Contraseña Cambiada correctamente.',
      data: null,
    });
  }
}
