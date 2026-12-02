import { AllowNull, BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";

@Table({
    tableName: 'view_bookmark',
    timestamps: true,
    paranoid: true,
})
export class ViewBookmarkEntity extends Model {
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