import { Body, Controller, Get, HttpException, HttpStatus, Put, UseGuards } from '@nestjs/common';
import { Res } from '@/common/utils/response';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { InjectConnection } from '@nestjs/sequelize';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FormDataRequest } from 'nestjs-form-data/dist/decorators';
import { Sequelize } from 'sequelize';
import { SettingsImagenDto } from '../dto/settings_imagen.dto';
import { SettingsService } from '../services/settings.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('settings')
@Controller('settings')
export class SettingsController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly settingsService: SettingsService,
  ) {}

  @Put('updateName')
  async updateName(@Body() body: { applicationName: string; supportEmails: string, linkName: string, linkUrl: string }) {
    // const transaction = await this.sequelize.transaction();
    try {
      const name = await this.settingsService.updateGeneralValue(
        'applicationName',
        body.applicationName,
      );
      const emails = await this.settingsService.updateGeneralValue(
        'supportEmails',
        body.supportEmails,
      );
      const linkName = await this.settingsService.updateGeneralValue(
        'linkName',
        body.linkName,
      );
      const linkUrl = await this.settingsService.updateGeneralValue(
        'linkUrl',
        body.linkUrl,
      );
      // await transaction.commit();
      return Res.success({
        message: 'Nombre actualizado exitosamente',
        data: { applicationName: name, supportEmails: emails, linkName: linkName, linkUrl: linkUrl },
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updateFavicon')
  @FormDataRequest()
  async updateFavicon(@Body() body: SettingsImagenDto) {
    try {
      const result = await this.settingsService.updateFavicon(body);
      return Res.success({
        message: 'Favicon actualizado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updateLogo')
  @FormDataRequest()
  async updateLogo(@Body() body: SettingsImagenDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.settingsService.updateLogo(body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Logo actualizado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updateBanner')
  @FormDataRequest()
  async updateBanner(@Body() body: SettingsImagenDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.settingsService.updateBanner(body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Banner actualizado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
