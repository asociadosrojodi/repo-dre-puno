import { ConnectionEnum } from "@/config/enums/connection.enum";
import { Injectable } from "@nestjs/common/decorators";
import { InjectModel } from "@nestjs/sequelize";
import { Transaction, Op } from "sequelize";
import { SettingsEntity } from "../entities/settings.entity";
import { ShortcutsEntity } from "../entities/shortcuts.entity";

@Injectable()
export class SettingsService {

  constructor(
    @InjectModel(SettingsEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly settingsEntity: typeof SettingsEntity,
    @InjectModel(ShortcutsEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly shortcutsEntity: typeof ShortcutsEntity
  ) { }
  async getEmail(t?: Transaction) {
    return await this.settingsEntity.findOne({
      where: {
        key: 'email'
      },
      transaction: t
    })
  }

  async getTokenReaderBook(t?: Transaction) {
    return await this.settingsEntity.findOne({
      where: {
        key: 'tokenReaderBook'
      },
      transaction: t
    })
  }

  async getLinkInfo(t?: Transaction) {
    return await this.settingsEntity.findAll({
      where: {
        key: ['linkName', 'linkUrl'],
        value: {
          [Op.not]: ['']
        }
      },
      transaction: t
    });
  }

  async getLogo() {
    return await this.settingsEntity.findOne({
      where: {
        key: 'logo'
      }
    });
  }

  async getApplicationName() {
    return await this.settingsEntity.findOne({
      where: {
        key: 'applicationName'
      }
    });
  }

  async getShortcuts() {
    return await this.shortcutsEntity.findAll({
      attributes: ['id', 'name', 'url'],
      order: [['name', 'asc']],
    });
  }
}