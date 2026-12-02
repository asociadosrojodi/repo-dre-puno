import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { RoleUserEntity } from '../entities/role_user.entity';
import { RoleHelper } from '../helpers/role.helper';
import { UserHelper } from '../helpers/user.helper';
import { ConnectionEnum } from '@/config/enums/connection.enum';

@Injectable()
export class RoleService {
  constructor(
    @InjectModel(RoleUserEntity, ConnectionEnum.TENANT_CONNECTION)
    private _roleUserEntity: typeof RoleUserEntity,
    private readonly userHelper: UserHelper,
    private readonly roleHelper: RoleHelper,
  ) {}

  async setRolesToUser(userId: number, rolesId: number[], t: Transaction): Promise<void> {
    await this.userHelper.getById(userId, { transaction: t });
    await this._roleUserEntity.destroy({
      where: { userId },
      transaction: t,
    });
    for (const roleId of new Set(rolesId)) {
      await this.roleHelper.getById(roleId);
      await this._roleUserEntity.create({ roleId, userId }, { transaction: t });
    }
  }
}
