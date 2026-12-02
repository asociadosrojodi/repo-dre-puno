import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Put,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LoginDto } from '../dto/login.dto';
import { AuthService } from '../services/auth.service';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize-typescript';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  @WithAsyncContext()
  async login(@Body() body: LoginDto, @Institution() institution: InstitutionRequest) {
    const result = await this.authService.login(body, institution);
    return Res.data(result);
  }

  @Post('reset-password')
  @WithAsyncContext()
  async resetPassword(
    @Body() body: ResetPasswordDto,
    @Institution() institution: InstitutionRequest,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      await this.authService.resetPassword(body, institution, transaction);
      transaction.commit();
      return Res.success({
        message: 'Se envío un enlace al correo ingresado.',
        data: null,
      });
    } catch (error) {
      transaction.rollback();
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('verify-reset-token')
  @WithAsyncContext()
  async checkResetPassword(@Body() body: { token: string }) {
    const result = await this.authService.checkResetPassword(body.token);
    return Res.data(result);
  }

  @Put('change-password')
  @WithAsyncContext()
  async changePassword(
    @Body() body: ChangePasswordDto,
    @Institution() institution: InstitutionRequest,
  ) {
    const t = await this.sequelize.transaction();
    try {
      await this.authService.changePassword(body, institution, t);
      t.commit();
      return Res.success({
        message: 'Contraseña Cambiada correctamente.',
        data: null,
      });
    } catch (error) {
      t.rollback();
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }
}
