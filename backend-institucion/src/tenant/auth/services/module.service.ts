import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { ModuleEntity } from '../entities/module.entity';
import { ModuleModel } from '../models/module.model';
import { ResponseModule } from '../models/response-modules.model';
import { MenuService } from './menu.service';
import { OptionService } from './option.service';
import { RoleService } from './role.service';

@Injectable()
export class ModuleService {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    @InjectModel(ModuleEntity, ConnectionEnum.TENANT_CONNECTION)
    private _moduleEntity: typeof ModuleEntity,
    private _roleService: RoleService,
    private _optionService: OptionService,
    private _menuService: MenuService,
  ) {}

  async find(id: number): Promise<ModuleModel> {
    const moduleModel = await this._moduleEntity.findOne({
      where: {
        id,
      },
      attributes: ['id', 'name', 'icon'],
      raw: true,
    });
    if (!moduleModel) throw new NotFoundException(`No encontramos el modulo con id:${id}`);
    return moduleModel as unknown as ModuleModel;
  }

  getListModuleByUser = async (userId: number) => {
    const roles = await this._roleService.getRolesByUser(userId);
    const rolIds = roles.map((rol) => rol.id);
    const listMenu = await this._menuService.getListMenuByRolIds(rolIds);
    const listOptions = await this._optionService.getOptionsByMenuIds(
      listMenu.map((menu) => menu.id),
    );

    const findUniqueModulesIds = [...new Set(listOptions.map((option) => option.moduleId))].filter(
      (item) => item !== null,
    );

    const modules: Array<ResponseModule> = [];

    const _listOptions = [...listOptions];
    for (const moduleId of findUniqueModulesIds) {
      const findModule = await this.find(moduleId);
      const optionsByModule = await this._optionService.getOptionsByModuleId(moduleId);

      const filterOptions = optionsByModule.filter((op) =>
        _listOptions.map((item) => item.id).includes(op.id),
      );

      for await (const option of filterOptions) {
        this._optionService.getSubOptionsRecursive(option, listOptions);
      }
      modules.push({
        ...findModule,
        isModule: true,
        options: filterOptions,
      });
    }
    return modules;
  };
}
