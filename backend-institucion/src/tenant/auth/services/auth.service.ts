import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { hash, compare } from 'bcrypt';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { UserEntity } from '../entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { UserService } from './user.service';
import { JwtPayload } from '../models/JwtPayload.model';
import { RoleService } from './role.service';
import { ModuleService } from './module.service';
import { jwtConstants } from '../constants';
import { SettingsService } from './settings.service';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { TokenService } from './token.service';
import { ConfigService } from '@nestjs/config';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { Sequelize, Transaction } from 'sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { EventEmitter2 } from '@nestjs/event-emitter';
import axios from 'axios';
@Injectable()
export class AuthService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    @InjectModel(UserEntity, ConnectionEnum.TENANT_CONNECTION)
    private userEntity: typeof UserEntity,
    private userService: UserService,
    private jwtService: JwtService,
    private roleService: RoleService,
    private moduleService: ModuleService,
    private settingsService: SettingsService,
    private eventEmitter: EventEmitter2,
    private tokenService: TokenService,
    private configService: ConfigService
  ) { }

  async createAssessment(token: string, {

  }) {
    const projectID = process.env.PROJECT_ID;
    const recaptchaKey = process.env.RECAPTCHA_KEY;
    const apiKey = process.env.API_KEY;
    const url = `https://recaptchaenterprise.googleapis.com/v1/projects/${projectID}/assessments?key=${apiKey}`;

    const requestBody = {
      event: {
        token: token,
        siteKey: recaptchaKey,
      },
    };

    try {
      const response = await axios.post(url, requestBody);
      const assessment = response.data;
      if (!assessment.tokenProperties.valid) {
        console.log(`The CreateAssessment call failed because the token was: ${assessment.tokenProperties.invalidReason}`);
        return null;
      }

      return assessment;
    } catch (error) {
      console.error('Error creating assessment:', error);
      return null;
    }
  }

  async login(user: LoginDto) {
    const { email, password, recaptchaToken } = user;

    const usedRecaptcha = (this.configService.get<string>('ENABLE_RECAPTCHA') === 'true');

    if (process.env.RECAPTCHA_KEY && usedRecaptcha) {
      if (!recaptchaToken) {
        throw new HttpException('¡Por favor, complete el reCAPTCHA!', HttpStatus.FORBIDDEN);
      }
      const isHuman = await this.createAssessment(recaptchaToken, {})
      if (isHuman.tokenProperties.valid === false || isHuman.riskAnalysis.score < 0.7) {
        throw new HttpException('reCAPTCHA verification failed', HttpStatus.FORBIDDEN);
      }
    }

    const findUser = await this.userService.findByEmail(email);
    const settings = await this.settingsService.getConfig();

    const checkPassword = (await compare(password, findUser.password));
    
    if (!checkPassword) {

      findUser.wrongAttemps = findUser.wrongAttemps + 1;
      if (findUser.wrongAttemps === 3) {
        findUser.blockedAt = new Date();
        findUser.save();
        throw new HttpException('¡Usuario bloqueado!, intente nuevamente en unos minutos', HttpStatus.FORBIDDEN);
      }
      else {
        findUser.save();
        throw new HttpException('¡Contraseña incorrecta!, le quedan ' + (3 - findUser.wrongAttemps), HttpStatus.FORBIDDEN);
      }

    }

    const requestSecurePassword = (this.configService.get<string>('ENABLE_SECURE_PASSWORD') === 'true');

    const profile = await this.userService.getUserProfile(findUser.id);
    const payload: JwtPayload = {
      id: findUser.id,
      name: findUser.name,
      email: findUser.email,
      avatar: profile.avatar,
    };
    const token = this.jwtService.sign(payload, jwtConstants);
    const roles = await this.roleService.getRolesByUser(findUser.id);
    const listModule = await this.moduleService.getListModuleByUser(findUser.id);
    const permissions = [];
    await findUser.update(
      {
        wrongAttemps: 0,
        blockedAt: null,
      },
    );
    return {
      user: payload,
      token,
      modules: listModule,
      roles,
      permissions,
      settings,
      requestSecurePassword
    };
  }

  async register(userRegister: RegisterDto) {
    const { name, email, password } = userRegister;

    if (password.length < 8) {
      throw new HttpException(
        '¡La contraseña debe tener mínimo 8 dígitos!',
        HttpStatus.BAD_REQUEST,
      );
    }

    const findUser = await this.userService.findByEmail(email);

    if (findUser) {
      throw new HttpException('Ya existe un usuario con este correo', HttpStatus.BAD_REQUEST);
    }

    const passwordHash = await hash(password, 12);

    const user = await this.userEntity.create({
      name,
      email,
      password: passwordHash,
      reset_password_token: null,
      isActive: false,
      isOnline: false,
    });

    return { user };
  }

  async checkUser(email: string): Promise<boolean> {
    const user = await this.userEntity.findOne({ where: { email } });
    return !!user;
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<void> {
    const find = await this.userService.findByEmail(resetPasswordDto.email);

    const { name, email } = find;

    const resetPasswordToken = this.tokenService.generateTokenResetPassword({
      name,
      email,
    });

    await this.userEntity.update(
      {
        resetPasswordToken,
      },
      {
        where: {
          id: find.id,
        },
      },
    );

    const subdomain = this.configService.get<string>('APP_DOMAIN_INSTITUTION');

    const defaultSubdomain = 'andheuris';

    const newSubdomain = subdomain.replace('subdomain', defaultSubdomain);

    const url = newSubdomain + '/change-password?reset_token=' + resetPasswordToken;

    const emailFrom = this.configService.get<string>('MAIL_FROM');

    const from = `bibliotecalatina" <${emailFrom}>`;

    const resetPasswordEvent = {
      from: from,
      email: email,
      name: find.name,
      url: url,
    };
    this.eventEmitter.emit('reset.password', resetPasswordEvent);
  }

  async checkResetPassword(token: string) {
    const result = await this.tokenService.checkResetPassword(token);

    if (!result.success)
      result.message = 'El token para cambiar la contraseña ha expirado, por favor genera otro.';

    const { success, message } = result;
    return { success, message };
  }

  async changePassword(data: ChangePasswordDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const { token, email, password } = data;

      if (password.length < 8) {
        throw new HttpException(
          '¡La contraseña debe tener mínimo 8 dígitos!',
          HttpStatus.BAD_REQUEST,
        );
      }

      const checkToken = await this.checkResetPassword(token);
      if (!checkToken.success) {
        throw new HttpException(checkToken.message, HttpStatus.BAD_REQUEST);
      }

      const findUser = await this.userService.findByEmail(email);

      if (findUser.resetPasswordToken !== token) {
        throw new HttpException(
          'El token de cambio de contraseña no esta asociado a este correo',
          HttpStatus.BAD_REQUEST,
        );
      }

      const passwordHash = await hash(password, 12);

      await findUser.update(
        {
          password: passwordHash,
          resetPasswordToken: null,
        },
        { transaction: t },
      );
      await t.commit();
    } catch (error) {
      await t.rollback();
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }
}
