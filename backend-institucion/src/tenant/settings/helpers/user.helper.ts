import { ConnectionEnum } from '@/config/enums/connection.enum';
import { UserEntity } from '@/tenant/auth/entities/user.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';

@Injectable()
export class UserHelper {
  constructor(
    @InjectModel(UserEntity, ConnectionEnum.TENANT_CONNECTION)
    private _userEntity: typeof UserEntity,
  ) {}

  async getAll(options?: {}): Promise<UserEntity[]> {
    const findUsers = await this._userEntity.findAll(options);
    return findUsers;
  }

  async getById(id: number, options?: {}): Promise<UserEntity> {
    const findUser = await this._userEntity.findByPk(id, options);
    if (!findUser) {
      throw new NotFoundException(`No encontramos el usuario con id: ${id}`);
    }
    return findUser;
  }

  async verifyEmail(id: number, email: string): Promise<void> {
    const findUser = await this._userEntity.findOne({
      where: {
        id: { [Op.ne]: id },
        email,
      },
    });

    if (findUser) {
      throw new NotFoundException(`Ya se encuentra el usuario con correo: ${email}`);
    }
  }
}
