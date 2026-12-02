import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { RoleEntity } from '../entities/role.entity';
import { Role, RoleModel } from '../models/role.model';
import { Op } from 'sequelize';
import { RoleUserEntity } from '../entities/role_user.entity';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { RoleUserModel } from '../models/role_user.model';
@Injectable()
export class RoleService {
  constructor(
    @InjectModel(RoleUserEntity, ConnectionEnum.TENANT_CONNECTION)
    private _roleUserEntity: typeof RoleUserEntity,
    @InjectModel(RoleEntity, ConnectionEnum.TENANT_CONNECTION)
    private _roleEntity: typeof RoleEntity,
  ) {}

  all = async () => {
    const result = await this._roleEntity.findAll({
      attributes: ['id', 'name', 'alias', 'level'],
    });
    return result.map((item) => RoleModel.map(item));
  };

  async getRolesByUser(userId: number) {
    const rolesPivot = (await this._roleUserEntity.findAll({
      where: {
        userId,
      },
    })) as Array<RoleUserModel>;

    const roles = (await this._roleEntity.findAll({
      where: {
        id: {
          [Op.in]: rolesPivot.map((rol) => rol.roleId),
        },
      },
      attributes: ['id', 'name', 'alias', 'level'],
      raw: true,
    })) as Array<Role>;
    return roles;
  }

  async setRolesToUser(
    userId: number,
    roles: Array<number>,
  ): Promise<
    Array<{
      roleId: number;
      userId: number;
      name: string;
    }>
  > {
    await this._roleUserEntity.destroy({
      where: { userId },
    });

    const newRoles = roles.map((rol) => ({
      roleId: rol,
      userId: userId,
    }));

    await this._roleUserEntity.bulkCreate(newRoles);

    const list = await this.getRolesByUser(userId);

    const mapList = list.map((rol) => ({
      roleId: rol.id,
      userId,
      name: rol.name,
    }));

    return mapList;
  }
}
