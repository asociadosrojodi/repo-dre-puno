import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SettingsEntity } from '../entities/settings.entity';
import { EditionEntity } from '@/tenant/book/entities/edition.entity';
import { FileEntity } from '@/tenant/book/entities/file.entity';
import { StorageService } from '@/common/services/storage.service';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class PublicService {
  constructor(
    @InjectModel(SettingsEntity, ConnectionEnum.TENANT_CONNECTION)
    private _settingsEntity: typeof SettingsEntity,
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly editionEntity: typeof EditionEntity,
    @InjectModel(FileEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly fileEntity: typeof FileEntity,
    private readonly storageService: StorageService,
    private readonly configService: ConfigService,
  ) {}

  async getConfig() {
    const settings = await this._settingsEntity.findAll();
    const emails = settings.find((i) => i.key === 'supportEmails')?.value ?? null;

    const usedRecaptcha = (this.configService.get<string>('ENABLE_RECAPTCHA') === 'true');

    const linkName = settings.find((i) => i.key == 'linkName')?.value ?? null;
    const linkUrl = settings.find((i) => i.key == 'linkUrl')?.value ?? null;

    return {
      applicationName: settings.find((i) => i.key == 'applicationName')?.value ?? null,
      favicon: settings.find((i) => i.key == 'favicon')?.value ?? null,
      logo: settings.find((i) => i.key == 'logo')?.value ?? null,
      banner: settings.find((i) => i.key == 'banner')?.value ?? null,
      supportEmails: emails ? emails.split(',') : [],
      usedRecaptcha,
      linkName,
      linkUrl
    };
  }

  async checkFileExists(editionId: number) {
    const edition = await this.editionEntity.findOne({
      where: {
        id: editionId,
      },
    });

    if (!edition) throw new NotFoundException('Edición no encontrada');

    const file = await this.fileEntity.findOne({
      where: {
        editionId: edition.id,
      },
    });
    if (!file) throw new NotFoundException('Registro de archivo no encontrada');

    const checkFile = await this.storageService.checkFile('./storage/' + file.file);

    return checkFile;
  }
}
