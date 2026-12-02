import { AllowNull, Column, DataType, Model, Table } from "sequelize-typescript";

@Table({
    tableName: 'system_configuration',
    timestamps: true,
    paranoid: true,
})
export class SettingsEntity extends Model{

    @AllowNull(false)
    @Column(DataType.STRING)
    value: string;

    @AllowNull(false)
    @Column(DataType.STRING)
    key: string;
}