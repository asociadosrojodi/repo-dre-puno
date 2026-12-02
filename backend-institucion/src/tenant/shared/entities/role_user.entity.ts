import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { RoleSharedEntity } from './role.entity';
import { UserSharedEntity } from './user.entity';

@Table({
  tableName: 'role_user',
  timestamps: false,
  paranoid: false,
})
export class RoleUserSharedEntity extends Model {
  @ForeignKey(() => RoleSharedEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  roleId: number;

  @ForeignKey(() => UserSharedEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  userId: number;

  @BelongsTo(() => RoleSharedEntity)
  role: RoleSharedEntity;

  @BelongsTo(() => UserSharedEntity)
  user: UserSharedEntity;
}
