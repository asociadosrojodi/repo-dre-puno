import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { MenuOptionSharedEntity } from './menu_option';
import { RoleSharedEntity } from './role.entity';

@Table({
  tableName: 'menu',
  timestamps: true,
  paranoid: true,
})
export class MenuSharedEntity extends Model {
  @ForeignKey(() => RoleSharedEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  roleId: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @BelongsTo(() => RoleSharedEntity)
  role: RoleSharedEntity;

  @HasMany(() => MenuOptionSharedEntity)
  menu_option: MenuOptionSharedEntity[];
}
