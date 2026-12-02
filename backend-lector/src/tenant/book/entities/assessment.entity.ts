import { AllowNull, Column, DataType, Default, Model, Table } from "sequelize-typescript";

@Table({
    tableName: 'assessment',
    timestamps: true,
    paranoid: true,
})
export class AssessmentEntity extends Model {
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
    @Default(0)
    @Column(DataType.DECIMAL(10, 2))
    assessment: number;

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