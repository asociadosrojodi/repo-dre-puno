import { AllowNull, Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { AuthorEditionEntity } from './author_edition.entity';

@Table({
  tableName: 'author',
  timestamps: true,
  paranoid: true,
})
export class AuthorEntity extends Model {
  @AllowNull(false)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  lastname: string;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @HasMany(() => AuthorEditionEntity)
  author_edition: AuthorEditionEntity[];
}
