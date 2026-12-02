import { AllowNull, Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { BookCareerEntity } from './book_career.entity';

@Table({
  tableName: 'career',
  timestamps: true,
  paranoid: true,
})
export class CareerEntity extends Model {
  @AllowNull(false)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(true)
  @Column(DataType.INTEGER)
  visits: number;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @HasMany(() => BookCareerEntity)
  book_career: BookCareerEntity[];
}
