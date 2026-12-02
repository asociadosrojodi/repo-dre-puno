import {
  AllowNull,
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  Table,
} from 'sequelize-typescript';
import { AuthorEditionEntity } from './author_edition.entity';
import { BookEntity } from './book.entity';
import { DublinCoreEntity } from './dublin_core.entity';
import { FileEntity } from './file.entity';
import { QuoteEntity } from './quote.entity';
import { AuthorEntity } from './author.entity';

@Table({
  tableName: 'edition',
  timestamps: true,
  paranoid: true,
})
export class EditionEntity extends Model {
  @ForeignKey(() => BookEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  bookId: number;

  @AllowNull(false)
  @Column(DataType.SMALLINT)
  numberEdition: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  isbn: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  editorial: string;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  numberPages: number;

  @AllowNull(true)
  @Column(DataType.INTEGER)
  visits: number;

  @AllowNull(true)
  @Column(DataType.DECIMAL(10, 2))
  rating: number;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @BelongsTo(() => BookEntity)
  book: BookEntity;

  @BelongsToMany(() => AuthorEntity, () => AuthorEditionEntity)
  authors: AuthorEntity[];

  @HasMany(() => AuthorEditionEntity)
  author_edition: AuthorEditionEntity[];

  @HasOne(() => DublinCoreEntity)
  dublin_core: DublinCoreEntity;

  @HasMany(() => QuoteEntity)
  quote: QuoteEntity[];

  @HasOne(() => FileEntity)
  file: FileEntity;
}
