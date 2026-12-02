import { AllowNull, Column, DataType, Model, Table } from "sequelize-typescript";

@Table({
    tableName: 'favorite',
    timestamps: true,
    paranoid: true,
})
export class FavoriteEntity extends Model {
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