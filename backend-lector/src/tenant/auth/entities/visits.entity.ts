import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { StudentEntity } from './student.entity';

@Table({
  tableName: 'visits',
  timestamps: true,
  paranoid: true,
})
export class VisitsEntity extends Model {
  @ForeignKey(() => StudentEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  studentId: number;

  @AllowNull(false)
  @Column(DataType.BIGINT)
  editionId: number;

  @AllowNull(false)
  @Column(DataType.BIGINT)
  institutionId: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  dbSource: string;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  readingTime: number;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @BelongsTo(() => StudentEntity)
  student: StudentEntity;
}
