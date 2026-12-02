import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { MenuOptionEntity } from '../entities/menu_option';
import { OptionEntity } from '../entities/option.entity';
import { MenuOptionModel } from '../models/menu_option.model';
import { OptionModel } from '../models/option.model';
import { OptionRecursiveModel } from '../models/response-modules.model';
@Injectable()
export class OptionService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    @InjectModel(MenuOptionEntity, ConnectionEnum.TENANT_CONNECTION)
    private _menuOptionEntity: typeof MenuOptionEntity,
    @InjectModel(OptionEntity, ConnectionEnum.TENANT_CONNECTION)
    private _optionEntity: typeof OptionEntity,
  ) {}

  getOptionsByMenuIds = async (menuIds: Array<number>): Promise<Array<OptionModel>> => {
    const listMenuOptionPivot = (await this._menuOptionEntity.findAll({
      where: {
        menuId: {
          [Op.in]: menuIds,
        },
      },
    })) as Array<MenuOptionModel>;

    const options = (await this._optionEntity.findAll({
      where: {
        id: {
          [Op.in]: listMenuOptionPivot.map((menuOption) => menuOption.optionId),
        },
      },
      attributes: ['id', 'name', 'nameUrl', 'moduleId', 'optionId', 'show'],
      order: [['order', 'ASC']],
      raw: true,
    })) as Array<OptionModel>;
    return options;
  };

  getOptionsByModuleId = async (moduleId: number): Promise<Array<OptionRecursiveModel>> => {
    const options = (await this._optionEntity.findAll({
      where: {
        moduleId: moduleId,
      },
      attributes: ['id', 'name', 'nameUrl', 'moduleId', 'optionId', 'show', 'icon'],
      order: [['order', 'ASC']],
      raw: true,
    })) as Array<OptionRecursiveModel>;

    return options;
  };

  getSubOptionsRecursive = (option: OptionRecursiveModel, listOptions: Array<OptionModel>) => {
    const childrens = listOptions.filter((item) => item.optionId === option.id);
    if (childrens.length === 0) return;

    option.options = childrens;
    for (const _option of option.options) {
      this.getSubOptionsRecursive(_option, listOptions);
    }
  };
}
