import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table
} from 'sequelize-typescript';
import { MenuSharedEntity } from './menu.entity';
import { OptionSharedEntity } from './option.entity';

@Table({
  tableName: 'menu_option',
  timestamps: false,
  paranoid: false,
})
export class MenuOptionSharedEntity extends Model {
  @ForeignKey(() => MenuSharedEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  menuId: number;

  @ForeignKey(() => OptionSharedEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  optionId: number;

  @BelongsTo(() => MenuSharedEntity)
  menu: MenuSharedEntity;

  @BelongsTo(() => OptionSharedEntity)
  option: OptionSharedEntity;
}
