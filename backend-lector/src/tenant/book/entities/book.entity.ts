import {
  AllowNull,
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { BookCareerEntity } from './book_career.entity';
import { CategoryEntity } from './category.entity';
import { EditionEntity } from './edition.entity';
import { CareerEntity } from './career.entity';

@Table({
  tableName: 'book',
  timestamps: true,
  paranoid: true,
})
export class BookEntity extends Model {
  @AllowNull(false)
  @Column(DataType.STRING)
  title: string;

  @ForeignKey(() => CategoryEntity)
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

  @BelongsTo(() => CategoryEntity)
  category: CategoryEntity;

  @BelongsToMany(() => CareerEntity, () => BookCareerEntity)
  careers: CareerEntity[];

  @HasMany(() => BookCareerEntity)
  book_career: BookCareerEntity[];

  @HasMany(() => EditionEntity)
  edition: EditionEntity[];
}
