import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SettingsEntity } from '../entities/settings.entity';

@Injectable()
export class SupportService {
  constructor(
    @InjectModel(SettingsEntity, ConnectionEnum.TENANT_CONNECTION)
    private _settingsEntity: typeof SettingsEntity,
  ) {}

  async getEmails() {
    const institutionSettings = await this._settingsEntity.findAll();

    const institutionSupportEmails = institutionSettings.find((i) => i.key === 'supportEmails')?.value ?? null;

    return {
      institution: institutionSupportEmails ? institutionSupportEmails.split(',') : [],
    };
  }
}
