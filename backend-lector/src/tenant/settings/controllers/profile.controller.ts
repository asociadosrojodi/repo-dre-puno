import { Res } from '@/common/utils/response';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { Body, Controller, Get, Put, Req, UseGuards, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FormDataRequest } from 'nestjs-form-data/dist/decorators';
import { SettingsImagenDto } from '../dto/settings_imagen.dto';
import { UserInfoUpdateDto } from '../dto/user-info-update.dto';
import { Request } from 'express';
import { ProfileService } from '../services/profile.service';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { UpdatePasswordDto } from '../dto/user-password.dto';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('settings/profile')
@Controller('settings/profile')
export class ProfileController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private _profileService: ProfileService,
  ) {}

  @Get('getUserInfo')
  @WithAsyncContext()
  async getUserInfo(@Req() req: Request) {
    const currentUser = req.user as JwtPayload;
    const result = await this._profileService.getUserInfo(currentUser.id);
    return Res.success({
      message: '',
      data: result,
    });
  }

  @Get('getShowPdfReader')
  @WithAsyncContext()
  async getShowPdfReader(@Institution() institution: InstitutionRequest) {
    const result = await this._profileService.getShowPdfReader(institution.databaseName);
    return Res.success({
      message: '',
      data: result,
    });
  }
  

  @Put('updateUserInfo')
  @WithAsyncContext()
  async updateUserInfo(
    @Req() req: Request, 
    @Body() data: UserInfoUpdateDto,
    @Institution() institution: InstitutionRequest
  ) {
    const currentUser = req.user as JwtPayload;
    const result = await this._profileService.updateUserInfo(currentUser.id, data, institution);
    return Res.success({
      message: 'Datos de usuario actualizado correctamente.',
      data: result,
    });
  }

  @Put('updateProfilePhoto')
  @FormDataRequest()
  @WithAsyncContext()
  async updateLogo(@Req() req: Request, @Body() data: SettingsImagenDto) {
    const currentUser = req.user as JwtPayload;
    const url = await this._profileService.updateUserProfilePhoto(currentUser.id, data.file);
    return Res.success({ message: 'Updated', data: url });
  }

  @Put('updatePassword/:id')
  @WithAsyncContext()
  async updatePassword(
    @Param('id') id: number,
    @Body() body: UpdatePasswordDto,
    @Institution() institution: InstitutionRequest,
  ) {
    const result = await this._profileService.updatePassword(id, body, institution);
    if (result!='correcto') {
      return Res.error(result);
    }
    return Res.success({
      message: 'Contraseña cambiada exitosamente',
      data: result,
    });
  }
}
