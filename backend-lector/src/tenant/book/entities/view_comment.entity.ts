import { AllowNull, BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";

@Table({
    tableName: 'view_comment',
    timestamps: true,
    paranoid: true,
})
export class ViewCommentEntity extends Model {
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

    @AllowNull(false)
    @Column(DataType.INTEGER)
    numberPage: number;

    @AllowNull(true)
    @Column(DataType.DATE)
    createdAt: Date;

    @AllowNull(true)
    @Column(DataType.DATE)
    updatedAt: Date;

    @AllowNull(true)
    @Column(DataType.DATE)
    deletedAt: Date;
}