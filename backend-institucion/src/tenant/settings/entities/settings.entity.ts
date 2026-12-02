import {
  AllowNull,
  Column,
  DataType,
  Model,
  Table,
} from 'sequelize-typescript';

@Table({
  tableName: 'system_configuration',
  timestamps: true,
  paranoid: true,
})
export class SettingsEntity extends Model {
  @AllowNull(false)
  @Column(DataType.STRING)
  key: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  value: string;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;
}
