import {
  AllowNull,
  Column,
  DataType,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { OptionSharedEntity } from './option.entity';

@Table({
  tableName: 'module',
  timestamps: true,
  paranoid: true,
})
export class ModuleSharedEntity extends Model {
  @AllowNull(false)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(true)
  @Column(DataType.TEXT)
  icon: string;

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
}
