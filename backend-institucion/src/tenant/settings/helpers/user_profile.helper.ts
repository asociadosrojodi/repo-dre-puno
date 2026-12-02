import { ConnectionEnum } from '@/config/enums/connection.enum';
import { UserProfileEntity } from '@/tenant/auth/entities/user_profile.entity';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class UserProfileHelper {
  constructor(
    @InjectModel(UserProfileEntity, ConnectionEnum.TENANT_CONNECTION)
    private _userProfileEntity: typeof UserProfileEntity,
  ) { }

  async findOne(options: {}) {
    const findUserProfile = await this._userProfileEntity.findOne(options);
    if (!findUserProfile) {
      console.log('__Error__', options)
      throw new Error(`No encontramos el perfil del usuario`);
    }
    return findUserProfile;
  }
}
