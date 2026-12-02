import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { MenuOptionSharedEntity } from './menu_option';
import { ModuleSharedEntity } from './module.entity';

@Table({
  tableName: 'option',
  timestamps: true,
  paranoid: true,
})
export class OptionSharedEntity extends Model {
  @ForeignKey(() => OptionSharedEntity)
  @AllowNull(true)
  @Column(DataType.BIGINT)
  optionId: number;

  @ForeignKey(() => ModuleSharedEntity)
  @AllowNull(true)
  @Column(DataType.BIGINT)
  moduleId: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  nameUrl: string;

  @AllowNull(true)
  @Column(DataType.TEXT)
  icon: string;

  @AllowNull(false)
  @Default(false)
  @Column(DataType.BOOLEAN)
  show: boolean;

  @AllowNull(false)
  @Default(0)
  @Column(DataType.INTEGER)
  order: number;
  
  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @HasMany(() => OptionSharedEntity)
  options: OptionSharedEntity[];

  @BelongsTo(() => ModuleSharedEntity)
  module: ModuleSharedEntity;

  @HasMany(() => MenuOptionSharedEntity)
  menu_option: MenuOptionSharedEntity[];
}
