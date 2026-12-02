import { StorageService } from '@/common/services/storage.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { SettingsImagenDto } from '../dto/settings_imagen.dto';
import { SettingsEntity } from '../entities/settings.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(SettingsEntity, ConnectionEnum.TENANT_CONNECTION)
    private _settingsEntity: typeof SettingsEntity,
    private readonly storageService: StorageService,
  ) { }

  async updateGeneralValue(key: string, value: string): Promise<string> {
    let row = await this._settingsEntity.findOne({ where: { key } });

    if (!row) {
      row = await this._settingsEntity.create({
        key: key,
        value: null,
      });
    }
    await row.update({ value });
    return row.value;
  }

  async updateFavicon(body: SettingsImagenDto) {
    const { file } = body;
    
    let findSettings = await this._settingsEntity.findOne({
      where: { key: 'favicon' },
    });

    if (!findSettings) {
      findSettings = await this._settingsEntity.create(
        {
          key: 'favicon',
          value: null,
        }
      );
    }
    const value = findSettings.value;
    if (value && value != 'favicon/favicon.png') {
      await this.storageService.delete(value);
    }

    const date = Date.now();
    const extension = file.mimetype.split('/')[1];

    const relativePath = await this.storageService.saveFile(
      'favicon',
      file.buffer,
      `${date}`,
      extension,
    );
    await findSettings.update({ value: relativePath });
    return relativePath;
  }

  async updateLogo(body: SettingsImagenDto, transaction: Transaction) {
    const { file } = body;
    let findSettings = await this._settingsEntity.findOne({
      where: { key: 'logo' },
    });

    if (!findSettings) {
      findSettings = await this._settingsEntity.create(
        {
          key: 'logo',
          value: null,
        },
        { transaction },
      );
    }

    const value = findSettings.value;
    if (value && value != 'logo/logo.png') {
      await this.storageService.delete(value);
    }

    const date = Date.now();
    const extension = file.mimetype.split('/')[1];
    const relativePath = await this.storageService.saveFile(
      'logo',
      file.buffer,
      `${date}`,
      extension,
    );
    await findSettings.update({ value: relativePath }, { transaction });
    return relativePath;
  }

  async updateBanner(body: SettingsImagenDto, transaction: Transaction) {
    const { file } = body;
    let findSettings = await this._settingsEntity.findOne({
      where: { key: 'banner' },
    });

    if (!findSettings) {
      findSettings = await this._settingsEntity.create(
        {
          key: 'banner',
          value: null,
        },
        { transaction },
      );
    }

    const value = findSettings.value;
    if (value && value != 'banner/banner.jpg') {
      await this.storageService.delete(value);
    }

    const date = Date.now();
    const extension = file.mimetype.split('/')[1];
    const relativePath = await this.storageService.saveFile(
      'banner',
      file.buffer,
      `${date}`,
      extension,
    );
    await findSettings.update({ value: relativePath }, { transaction });
    return relativePath;
  }
}
