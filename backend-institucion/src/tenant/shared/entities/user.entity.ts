import {
  AllowNull,
  Column,
  DataType,
  Default,
  HasMany,
  HasOne,
  Model,
  Table,
  Unique,
} from 'sequelize-typescript';
import { RoleUserEntity } from '../../auth/entities/role_user.entity';
import { UserProfileSharedEntity } from './user_profile.entity';

@Table({
  tableName: 'user',
  timestamps: true,
  paranoid: true,
})
export class UserSharedEntity extends Model {
  @AllowNull(false)
  @Default(false)
  @Column(DataType.BOOLEAN)
  isActive: boolean;

  @AllowNull(false)
  @Default(false)
  @Column(DataType.BOOLEAN)
  isEmailVerified: boolean;

  @AllowNull(false)
  @Unique(true)
  @Column(DataType.STRING)
  email: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  password: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  resetPasswordToken: string;

  @AllowNull(true)
  @Column(DataType.DATE)
  lastLogin: Date;

  @AllowNull(true)
  @Column(DataType.INTEGER)
  wrongAttemps: number;

  @AllowNull(true)
  @Column(DataType.DATE)
  blockedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @HasOne(() => UserProfileSharedEntity)
  user_profile: UserProfileSharedEntity;

  @HasMany(() => RoleUserEntity)
  role_user: RoleUserEntity[];
}
