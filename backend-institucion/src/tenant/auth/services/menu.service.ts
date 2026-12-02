import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { MenuModel } from '../models/menu.model';
import { MenuEntity } from '../entities/menu.entity';
import { Op } from 'sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize-typescript';
@Injectable()
export class MenuService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    @InjectModel(MenuEntity, ConnectionEnum.TENANT_CONNECTION)
    private _menuEntity: typeof MenuEntity,
  ) {}

  async getListMenuByRolIds(roleIds: Array<number>): Promise<Array<MenuModel>> {
    const listMenu = (await this._menuEntity.findAll({
      where: {
        roleId: {
          [Op.in]: roleIds,
        },
      },
    })) as Array<MenuModel>;

    return listMenu;
  }
}
