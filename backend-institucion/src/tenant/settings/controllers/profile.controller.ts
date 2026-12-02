import { Body, Controller, Get, HttpException, HttpStatus, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FormDataRequest } from 'nestjs-form-data/dist/decorators';
import { Res } from '@/common/utils/response';
import { ProfileService } from '../services/profile.service';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { Session } from '@/tenant/auth/decorators/session';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { UserInfoUpdateDto } from '../dto/user-info-update.dto';
import { ImageUpdateDto } from '../dto/image-update.dto';
import { UpdatePasswordDto } from '../dto/update_password.dto';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize';
import { UserService } from '../services/user.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('settings/profile')
@Controller('settings/profile')
export class ProfileController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private _profileService: ProfileService,
    private readonly userService: UserService,
  ) {}

  @Get('getUserInfo')
  async getUserInfo(@Session() session: JwtPayload) {
    const { id } = session;
    const result = await this._profileService.getUserInfo(id);
    return Res.success({
      message: 'Usuario recuperado correctamente',
      data: result,
    });
  }

  @Put('updateUserInfo')
  async updateUserInfo(@Session() session: JwtPayload, @Body() data: UserInfoUpdateDto) {
    const { id } = session;
    const result = await this._profileService.updateUserInfo(id, data);
    if(result.name==null) {
     return Res.error(result.response);
    }
    return Res.success({
      message: 'Updated',
      data: result,
    });
  }

  @Put('updatePassword')
  async updatePassword(@Body() body: UpdatePasswordDto, @Session() session: JwtPayload) {
    const transaction = await this.sequelize.transaction();
    const { id } = session;
    try {
      const result = await this.userService.updatePassword(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Contraseña cambiada exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updateProfilePhoto')
  @FormDataRequest()
  async updateLogo(@Body() data: ImageUpdateDto, @Session() session: JwtPayload) {
    const { id } = session;
    const url = await this._profileService.updateUserProfilePhoto(data.file, id);
    return Res.success({ message: 'Updated', data: url });
  }
}
