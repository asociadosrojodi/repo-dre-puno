import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UserHelper } from '../helpers/user.helper';
import { Op, Transaction } from 'sequelize';
import { hash, compare } from 'bcrypt';
import { UserResponse } from '../responses/user.response';
import { UserProfileAvatarDto } from '../dto/user_profile_avatar.dto';
import { UserDto } from '../dto/user.dto';
import { UpdateStatusDto } from '../dto/update_status.dto';
import { UpdatePasswordDto } from '../dto/update_password.dto';
import { AssignRolesDto } from '../dto/assign_roles.dto';
import { UserAllResponse } from '../responses/user_all.response';
import { StorageService } from '@/common/services/storage.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { RoleService } from './role.service';
import { UserEntity } from '@/tenant/auth/entities/user.entity';
import { UserProfileEntity } from '@/tenant/auth/entities/user_profile.entity';
import { RoleEntity } from '@/tenant/auth/entities/role.entity';
import { UserUpdateDto } from '../dto/user-update.dto';
import { ValidPassword } from '../helpers/valid-password.helper';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(UserEntity, ConnectionEnum.TENANT_CONNECTION)
    private _userEntity: typeof UserEntity,
    @InjectModel(UserProfileEntity, ConnectionEnum.TENANT_CONNECTION)
    private _userProfileEntity: typeof UserProfileEntity,
    @InjectModel(RoleEntity, ConnectionEnum.TENANT_CONNECTION)
    private _roleEntity: typeof RoleEntity,
    private readonly userHelper: UserHelper,
    private readonly roleService: RoleService,
    private readonly storageService: StorageService,
  ) {}

  private pageSize = 10;

  async findAll(currentUserId: number, page: number, search?: string) {
    const conditions = search
      ? {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const findUsers = await this._userEntity.findAndCountAll({
      where: conditions,
      include: [
        { association: 'user_profile' },
        {
          association: 'role_user',
          separate: true,
          include: [{ association: 'role' }],
          order: [['role', 'level', 'asc']],
        },
      ],
      limit: this.pageSize,
      offset: page * this.pageSize,
    });

    const users: UserResponse[] = findUsers.rows
      .filter((user) => user.id !== currentUserId)
      .map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
        mainRole: user.role_user.map((ru) => ru.role.name)[0],
      }));

    const result: UserAllResponse = {
      page,
      pageSize: this.pageSize,
      total: findUsers.count,
      users,
    };

    return result;
  }

  async findOne(id: number) {
    const findUser = await this.userHelper.getById(id, {
      include: [
        { association: 'user_profile' },
        {
          association: 'role_user',
          separate: true,
          include: { association: 'role' },
          order: [['role', 'level', 'asc']],
        },
      ],
    });

    const user: UserResponse = {
      id: findUser.id,
      name: findUser.name,
      email: findUser.email,
      isActive: findUser.isActive,
      mainRole: findUser.role_user.map((i) => i.role.name)[0],
    };

    return user;
  }

  async findAllRoles() {
    const findRoles = await this._roleEntity.findAll({
      attributes: ['id', 'name'],
    });
    return findRoles;
  }

  async getConfigRoles(userId: number) {
    const findRoles = await this._roleEntity.findAll({
      attributes: ['id', 'name'],
      include: [
        {
          association: 'role_user',
          where: { userId },
          required: false,
          include: [{ association: 'user' }],
        },
      ],
    });

    const roles = findRoles.map((i) => ({
      id: i.id,
      name: i.name,
      isAssigned: i.role_user[0] ? true : false,
    }));

    return roles;
  }


  async create(body: UserDto, t: Transaction) {
    const { name, email, password, phone, rolesId } = body;

    ValidPassword.test(password);
    
    await this.userHelper.verifyEmail(0, email);
    const passwordHash = await hash(password, 12);
    const newUser = await this._userEntity.create(
      { name, email, password: passwordHash, isEmailVerified: true, isActive: true },
      { transaction: t },
    );
    await this.roleService.setRolesToUser(newUser.id, rolesId, t);
    await this._userProfileEntity.create({ userId: newUser.id, phone }, { transaction: t });
  }

  async update(id: number, body: UserUpdateDto, t: Transaction): Promise<UserEntity> {
    const { name, email, rolesId } = body;
    const findUser = await this.userHelper.getById(id);
    await this.userHelper.verifyEmail(id, email);
    await findUser.update({ name, email }, { transaction: t });
    await this.setConfigRoles(id, { rolesId }, t);
    return findUser;
  }

  async updateStatus(id: number, body: UpdateStatusDto, t: Transaction) {
    const { isActive } = body;

    const countUsers = await this._userEntity.count({
      where: { id: { [Op.ne]: id }, isActive: true },
    });
    if (!countUsers) {
      throw new NotFoundException(
        `Es el único usuario activo en el sistema, por lo tanto no se puede desactivar`,
      );
    }

    const findUser = await this.userHelper.getById(id);
    await findUser.update({ isActive }, { transaction: t });
    return findUser;
  }

  async updatePassword(id: number, body: UpdatePasswordDto, t: Transaction) {
    const { password } = body;

    ValidPassword.test(password);
    
    const findUser = await this.userHelper.getById(id);
    const passwordHash = await hash(password, 12);
    await findUser.update({ password: passwordHash }, { transaction: t });
  }

  async setConfigRoles(id: number, body: AssignRolesDto, t: Transaction) {
    await this.roleService.setRolesToUser(id, body.rolesId, t);
  }

  async delete(id: number, currentUserId: number, password: string, t: Transaction) {
    const findCurrentUser = await this.userHelper.getById(currentUserId);
    const checkPassword = await compare(password, findCurrentUser.password);
    if (!checkPassword) {
      throw new NotFoundException('Contraseña incorrecta');
    }

    const countUsers = await this._userEntity.count();
    if (countUsers === 1) {
      throw new NotFoundException(
        `Es el único usuario en el sistema, por lo tanto no se puede eliminar`,
      );
    }

    const findUser = await this.userHelper.getById(id, {
      include: [
        { association: 'user_profile' },
        {
          association: 'role_user',
          include: [{ association: 'role' }],
        },
      ],
    });

    for (const role_user of findUser.role_user) {
      await role_user.destroy({ transaction: t });
    }
    await findUser.user_profile.destroy({ transaction: t });
    await findUser.destroy({ transaction: t });
  }

  async updateAvatar(id: number, body: UserProfileAvatarDto, t: Transaction) {
    const { file } = body;
    const findUser = await this.userHelper.getById(id, {
      include: [{ association: 'user_profile' }],
    });

    if (findUser.user_profile.avatar) {
      await this.storageService.delete(findUser.user_profile.avatar);
    }

    const date = Date.now();
    const extension = file.mimetype.split('/')[1];
    const relativePathAvatar = await this.storageService.saveFile(
      'avatar',
      file.buffer,
      `${date}`,
      extension,
    );

    await findUser.user_profile.update({ avatar: relativePathAvatar }, { transaction: t });
  }
}
