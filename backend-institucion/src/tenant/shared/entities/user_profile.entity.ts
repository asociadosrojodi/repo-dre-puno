import {
    AllowNull,
    BelongsTo,
    Column,
    DataType,
    ForeignKey,
    Model,
    Table,
} from "sequelize-typescript";
import { UserSharedEntity } from "./user.entity";

@Table({
    tableName: "user_profile",
    timestamps: true,
    paranoid: true,
})
export class UserProfileSharedEntity extends Model {
    @ForeignKey(() => UserSharedEntity)
    @AllowNull(false)
    @Column(DataType.BIGINT)
    userId: number;

    @AllowNull(true)
    @Column(DataType.STRING)
    avatar: string;

    @AllowNull(true)
    @Column(DataType.STRING)
    phone: string;

    @AllowNull(true)
    @Column(DataType.DATE)
    createdAt: Date;

    @AllowNull(true)
    @Column(DataType.DATE)
    updatedAt: Date;

    @AllowNull(true)
    @Column(DataType.DATE)
    deletedAt: Date;

    @BelongsTo(() => UserSharedEntity)
    user: UserSharedEntity;
}
