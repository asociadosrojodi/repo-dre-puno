import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { LoginDto } from '../dto/login.dto';
import { hash, compare } from 'bcrypt';
import { JwtPayload } from '../models/JwtPayload.model';
import { jwtConstants } from '../constants';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { TokenService } from './token.service';
import { ConfigService } from '@nestjs/config';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { StudentService } from './student.service';
import { JwtService } from '@nestjs/jwt';
import { ModuleHelper } from '../helpers/module.helper';
import { Transaction } from 'sequelize';
import { InstitutionRequest } from '@/config/request.model';
import { SettingsService } from '@/tenant/settings/services/settings.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ResetPasswordEvent } from '@/events/events/reset-password.event';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { CareerEntity } from '@/tenant/book/entities/career.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly studentService: StudentService,
    private readonly tokenService: TokenService,
    private readonly jwtService: JwtService,
    private readonly settingsService: SettingsService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    @InjectModel(CareerEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly careerEntity: typeof CareerEntity,
  ) {}

  async login(user: LoginDto, institution: InstitutionRequest) {
    const { email, password } = user;

    const findStudent = await this.studentService.findByEmail(email);

    const checkPassword = (await compare(password, findStudent.password));
    if (!checkPassword) {
      throw new HttpException('¡Contraseña incorrecta!', HttpStatus.FORBIDDEN);
    }

    const mapStudent = await this.studentService.profile(findStudent.id);

    const career = await this.careerEntity.findOne({
      where: { id: findStudent.careerId },
    });

    const careerName = career ? career.name : '';

    const payload: JwtPayload = {
      id: mapStudent.studentId,
      name: `${mapStudent.name} ${mapStudent.lastname}`,
      email: mapStudent.email,
      avatar: mapStudent.avatar,
    };

    const token = this.jwtService.sign(payload, jwtConstants);
    // const linkInfo = await this.settingsService.getLinkInfo();
    const linksInfo = await this.settingsService.getShortcuts();
    const modules = ModuleHelper.list(linksInfo);

    const tokenReaderBook = await this.settingsService.getTokenReaderBook();
    const logoSetting = await this.settingsService.getLogo();
    const appSetting = await this.settingsService.getApplicationName();
    const serverAdmin = this.configService.get<string>('APP_SERVER_INSTITUTION');
    const logoUrl = logoSetting.value ? logoSetting.value : 'logo/logo.png';

    const logo = serverAdmin + '/api/storage/getFile?url=' + logoUrl;
    const name = appSetting.value ? appSetting.value : 'Biblioteca Latina';

    findStudent.lastLogin = new Date();
    findStudent.save();

    const mapInstitution = {
      user: { career: careerName, ...payload },
      logo,
      name,
      token,
      modules,
      tokenReaderBook: tokenReaderBook.value,
      institution,
    };

    return mapInstitution;
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
    institution: InstitutionRequest,
    t: Transaction,
  ) {
    const { email } = resetPasswordDto;

    const findStudent = await this.studentService.findByEmail(email);

    const resetPasswordToken = this.tokenService.generateTokenResetPassword({
      name: findStudent.person.name,
      document: findStudent.person.documentNumber,
      email,
    });

    await findStudent.update({ resetPasswordToken }, { transaction: t });

    const url = institution.origin + '/change-password?reset_token=' + resetPasswordToken;
    const emailFrom = this.configService.get<string>('MAIL_FROM');
    const from = `biblioteca-mailbox" <${emailFrom}>`;

    const resetPasswordEvent = new ResetPasswordEvent();

    resetPasswordEvent.email = email;
    resetPasswordEvent.url = url;
    resetPasswordEvent.name = findStudent.person.name;
    resetPasswordEvent.from = from;

    this.eventEmitter.emit('reset.password', resetPasswordEvent);
  }

  async checkResetPassword(token: string) {
    const result = await this.tokenService.checkResetPassword(token);

    if (!result.success)
      result.message = 'El token para cambiar la contraseña ha expirado, por favor genera otro.';

    const { success, message } = result;
    return { success, message };
  }

  async changePassword(data: ChangePasswordDto, institution: InstitutionRequest, t: Transaction) {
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

    const findStudent = await this.studentService.findByEmail(email);

    if (findStudent.resetPasswordToken !== token) {
      throw new HttpException(
        'El token de cambio de contraseña no esta asociado a este correo',
        HttpStatus.BAD_REQUEST,
      );
    }

    const passwordHash = await hash(password, 12);

    await findStudent.update(
      {
        password: passwordHash,
        resetPasswordToken: null,
      },
      { transaction: t },
    );
  }

  async checkUser(email: string): Promise<boolean> {
    const user = await this.studentService.findOne({ where: { email } });
    return !!user;
  }
}
