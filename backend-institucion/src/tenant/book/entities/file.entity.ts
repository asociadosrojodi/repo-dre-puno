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
  tableName: 'file',
  timestamps: true,
  paranoid: true,
})
export class FileEntity extends Model {
  @ForeignKey(() => EditionEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  editionId: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  file: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  encryptedFileUrl: string;
    
  @AllowNull(false)
  @Column(DataType.BOOLEAN)
  isDownloadable: boolean;

  @AllowNull(false)
  @Column(DataType.STRING)
  front: string;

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
