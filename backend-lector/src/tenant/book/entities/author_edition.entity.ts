import { AllowNull, BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { AuthorEntity } from './author.entity';
import { EditionEntity } from './edition.entity';

@Table({
  tableName: 'author_edition',
  timestamps: false,
  paranoid: false,
})
export class AuthorEditionEntity extends Model {
  @ForeignKey(() => AuthorEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  authorId: number;

  @ForeignKey(() => EditionEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  editionId: number;

  @BelongsTo(() => AuthorEntity)
  author: AuthorEntity;

  @BelongsTo(() => EditionEntity)
  edition: EditionEntity;
}
