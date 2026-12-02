import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { EditionEntity } from './edition.entity';

@Table({
  tableName: 'dublin_core',
  timestamps: true,
  paranoid: true,
})
export class DublinCoreEntity extends Model {
  @ForeignKey(() => EditionEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  editionId: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  title: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  keywords: string;

  @AllowNull(false)
  @Column(DataType.TEXT)
  description: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  source: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  language: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  relation: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  coverage: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  date: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  resourceType: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  format: string;

  @AllowNull(true)
  @Column(DataType.BIGINT)
  idResource: number;

  @AllowNull(true)
  @Column(DataType.STRING)
  creator: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  editor: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  collaborator: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  rights: string;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @BelongsTo(() => EditionEntity)
  edition: EditionEntity;
}
