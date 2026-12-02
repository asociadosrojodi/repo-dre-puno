import { UserEntity } from '../entities/user.entity';
import { UserProfile, UserProfileModel } from './user_profile.model';

export interface User {
  id: number;
  isActive: boolean;
  isEmailVerified: boolean;
  email: string;
  name: string;
  lastLogin: Date;
  profile: UserProfile;
  password: string;
}

export class UserModel {
  static map(userEntity: UserEntity): User {
    return {
      id: userEntity.id as number,
      isActive: userEntity.isActive,
      isEmailVerified: userEntity.isEmailVerified,
      email: userEntity.email,
      name: userEntity.name,
      lastLogin: userEntity.lastLogin,
      password: userEntity.password,
      profile: UserProfileModel.map(userEntity.user_profile),
    };
  }
}
