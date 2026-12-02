import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MemoryStoredFile } from 'nestjs-form-data';
import { UserInfoUpdateDto } from '../dto/user-info-update.dto';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { UserEntity } from '../../auth/entities/user.entity';
import { UserProfileEntity } from '../../auth/entities/user_profile.entity';
import { StorageService } from '@/common/services/storage.service';

@Injectable()
export class ProfileService {
  constructor(
    @InjectModel(UserEntity, ConnectionEnum.TENANT_CONNECTION)
    private _userEntity: typeof UserEntity,
    @InjectModel(UserProfileEntity, ConnectionEnum.TENANT_CONNECTION)
    private _userProfileEntity: typeof UserProfileEntity,
    private _storageService: StorageService,
  ) {}

  async getCurrentUser(id: number) {
    const findUser = await this._userEntity.findOne({
      where: { id },
    });
    if (!findUser) {
      throw new Error('No encontramos el usuario');
    }
    return findUser;
  }

  async getCurrentUserProfile(userId: number) {
    const findUserProfile = await this._userProfileEntity.findOne({
      where: { userId },
    });
    if (!findUserProfile) {
      throw new Error('No encontramos el perfil del usuario');
    }
    return findUserProfile;
  }

  async getUserInfo(userId: number) {
    const user = await this.getCurrentUser(userId);
    const profile = await this.getCurrentUserProfile(userId);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      profileAvatar: profile.avatar,
      profilePhone: profile.phone,
    };
  }

  async updateUserInfo(userId: number, data: UserInfoUpdateDto) {
    const { name, email, profilePhone } = data;

    const findUser = await this.getCurrentUser(userId);
    await findUser.update({ name, email });

    const findUserProfile = await this.getCurrentUserProfile(userId);
    await findUserProfile.update({ phone: profilePhone });
    if (name.match(/[0-9!@#$%^&*(),.?":{}|<>]/)) {
      return {response:'El nombre no puede contener números o caracteres especiales'}
      ;
    }

    if (profilePhone.length !== 9) {
      return {response:'El número de teléfono debe tener 9 caracteres'};
    }
    return {
      name: findUser.name,
      email: findUser.email,
      profilePhone: findUserProfile.phone,
      profileAvatar: findUserProfile.avatar,
    };
  }

  async updateUserProfilePhoto(file: MemoryStoredFile, userId: number) {
    const findUserProfile = await this.getCurrentUserProfile(userId);
    await this._storageService.delete(findUserProfile.avatar);
    const relativePath = await this._storageService.saveFile(
      'users',
      file.buffer,
      file.originalName,
      file.extension,
    );
    await findUserProfile.update({ avatar: relativePath });
    return relativePath;
  }
}
