import { StudentEntity } from "@/tenant/auth/entities/student.entity";
import { AllowNull, BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";

@Table({
    tableName: 'comment',
    timestamps: true,
    paranoid: true,
})
export class CommentEntity extends Model {
    @ForeignKey(() => StudentEntity)
    @AllowNull(false)
    @Column(DataType.BIGINT)
    studentId: number;

    @AllowNull(false)
    @Column(DataType.STRING)
    dbSource: string;

    @AllowNull(false)
    @Column(DataType.STRING)
    tableSource: string;

    @AllowNull(false)
    @Column(DataType.BIGINT)
    idSource: number;

    @AllowNull(false)
    @Column(DataType.TEXT)
    comment: string;

    @AllowNull(true)
    @Column(DataType.DATE)
    createdAt: Date;

    @AllowNull(true)
    @Column(DataType.DATE)
    updatedAt: Date;

    @AllowNull(true)
    @Column(DataType.DATE)
    deletedAt: Date;

    @AllowNull(true)
    @Column(DataType.NUMBER)
    replyId: number;

    @BelongsTo(() => StudentEntity)
    student: StudentEntity;
}