import { AllowNull, BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { BookEntity } from './book.entity';
import { CareerEntity } from './career.entity';

@Table({
  tableName: 'book_career',
  timestamps: false,
  paranoid: false,
})
export class BookCareerEntity extends Model {
  @ForeignKey(() => BookEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  bookId: number;

  @ForeignKey(() => CareerEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  careerId: number;

  @BelongsTo(() => BookEntity)
  book: BookEntity;

  @BelongsTo(() => CareerEntity)
  career: CareerEntity;
}
