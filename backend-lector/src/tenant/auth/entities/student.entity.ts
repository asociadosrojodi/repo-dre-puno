import { CareerEntity } from '@/tenant/book/entities/career.entity';
import { CommentEntity } from '@/tenant/book/entities/comment.entity';
import { PersonEntity } from '@/tenant/shared/entities/person.entity';
import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Model,
  Table,
  Unique,
} from 'sequelize-typescript';

@Table({
  tableName: 'student',
  timestamps: true,
  paranoid: true,
})
export class StudentEntity extends Model {
  @AllowNull(false)
  @Unique(true)
  @Column(DataType.STRING)
  email: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  password: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  avatar: string;

  @AllowNull(false)
  @Default(false)
  @Column(DataType.BOOLEAN)
  isActive: boolean;

  @AllowNull(false)
  @Default(false)
  @Column(DataType.BOOLEAN)
  isEmailVerified: boolean;

  @AllowNull(true)
  @Column(DataType.STRING)
  resetPasswordToken: string;

  @AllowNull(true)
  @Column(DataType.DATE)
  lastLogin: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  createdAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  updatedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  deletedAt: Date;

  @ForeignKey(() => PersonEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  personId: number;

  @BelongsTo(() => PersonEntity)
  person: PersonEntity;

  @ForeignKey(() => CareerEntity)
  @AllowNull(false)
  @Column(DataType.BIGINT)
  careerId: number;

  @BelongsTo(() => CareerEntity)
  career: CareerEntity;

  @HasMany(() => CommentEntity)
  comment: CommentEntity[];
}
