import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SettingsEntity } from '../entities/settings.entity';

@Injectable()
export class PublicService {
  constructor(
    @InjectModel(SettingsEntity, ConnectionEnum.TENANT_CONNECTION)
    private _settingsEntity: typeof SettingsEntity,
  ) {}

  async getConfig() {
    const settings = await this._settingsEntity.findAll();
    
    const emails = []; // Implementar con bd institucion 🧐

    return {
      applicationName: settings.find((i) => i.key == 'applicationName')?.value ?? null,
      favicon: settings.find((i) => i.key == 'favicon')?.value ?? null,
      logo: settings.find((i) => i.key == 'logo')?.value ?? null,
      banner: settings.find((i) => i.key == 'banner')?.value ?? null,
      supportEmails: [],
      institutionLoginComponent: 'loginOne'
    };
  }
}
