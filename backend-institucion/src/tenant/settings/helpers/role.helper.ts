import { ConnectionEnum } from '@/config/enums/connection.enum';
import { RoleEntity } from '@/tenant/auth/entities/role.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class RoleHelper {
  constructor(
    @InjectModel(RoleEntity, ConnectionEnum.TENANT_CONNECTION)
    private _roleEntity: typeof RoleEntity,
  ) {}

  async getAll(): Promise<RoleEntity[]> {
    const findRoles = await this._roleEntity.findAll();
    return findRoles;
  }

  async getById(id: number, options?: {}): Promise<RoleEntity> {
    const findRole = await this._roleEntity.findByPk(id, options);
    if (!findRole) {
      throw new NotFoundException(`No encontramos el rol con id:${id}`);
    }
    return findRole;
  }
}
