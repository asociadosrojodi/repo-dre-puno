import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { FileEntity } from './file.entity';

@Table({
  tableName: 'book_content',
  timestamps: false,
  paranoid: false,
})
export class BookContentEntity extends Model {
  @ForeignKey(() => FileEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  fileId: number;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  page: number;

  @AllowNull(false)
  @Column(DataType.TEXT)
  content: string;

  @AllowNull(false)
  @Column(DataType.TEXT)
  formattedContent: string;

  @BelongsTo(() => FileEntity)
  file: FileEntity;
}
