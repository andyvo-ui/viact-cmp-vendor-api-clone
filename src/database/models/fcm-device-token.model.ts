import {
  Table,
  Column,
  Model,
  PrimaryKey,
  CreatedAt,
  UpdatedAt,
  DataType,
} from 'sequelize-typescript';

@Table({ tableName: 'fcm_device_tokens' })
export class FcmDeviceToken extends Model<FcmDeviceToken> {
  @PrimaryKey
  @Column
  id: string;

  @Column
  token: string;

  @Column
  user_id: string;

  @Column({ type: DataType.JSON, allowNull: true })
  device_info: any;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
