import { AllowNull, Column, DataType, Default, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'book',
  timestamps: true,
  paranoid: true,
})
export class BookEntity extends Model {
  @AllowNull(false)
  @Column(DataType.STRING)
  title: string;

  @AllowNull(false)
  @Column(DataType.BIGINT)
  categoryId: number;

  @AllowNull(false)
  @Default(true)
  @Column(DataType.BOOLEAN)
  isPrintable: boolean;

  @AllowNull(false)
  @Default(true)
  @Column(DataType.BOOLEAN)
  isBought: boolean;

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
