import {
  Table,
  Column,
  Model,
  PrimaryKey,
  DataType,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';

@Table({ tableName: 'user_notification_settings' })
export class UserNotificationSetting extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ type: DataType.STRING })
  company_code: string;

  @Column({ type: DataType.STRING })
  user_id: string;

  @Column({ type: DataType.STRING })
  feature: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  sms: boolean;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  email: boolean;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  push: boolean;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  whatsapp: boolean;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
