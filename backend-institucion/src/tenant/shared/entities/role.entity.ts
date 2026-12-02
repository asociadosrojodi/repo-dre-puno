import { AllowNull, Column, DataType, HasMany, Model, Table, Unique } from 'sequelize-typescript';
import { RoleUserSharedEntity } from '../entities/role_user.entity';
import { MenuSharedEntity } from '../entities/menu.entity';

@Table({
  tableName: 'role',
  timestamps: true,
  paranoid: true,
})
export class RoleSharedEntity extends Model {
  @AllowNull(false)
  @Unique(true)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  alias: string;

  @AllowNull(true)
  @Column(DataType.INTEGER)
  level: number;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @HasMany(() => RoleUserSharedEntity)
  role_user: RoleUserSharedEntity[];

  @HasMany(() => MenuSharedEntity)
  menus: MenuSharedEntity[];
}
