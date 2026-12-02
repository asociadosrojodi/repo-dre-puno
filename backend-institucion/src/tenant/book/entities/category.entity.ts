import { AllowNull, Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { BookEntity } from './book.entity';

@Table({
  tableName: 'category',
  timestamps: true,
  paranoid: true,
})
export class CategoryEntity extends Model {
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

  @HasMany(() => BookEntity)
  book: BookEntity[]
}
