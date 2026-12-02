import { UserProfileEntity } from '../entities/user_profile.entity';

export interface UserProfile {
  id: number;
  userId: number;
  avatar: string;
  phone: string;
}

export class UserProfileModel {
  static map(profile: UserProfileEntity): UserProfile {
    return {
      id: profile.id,
      userId: profile.userId,
      avatar: profile.avatar,
      phone: profile.phone,
    };
  }
}
