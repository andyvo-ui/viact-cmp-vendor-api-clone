import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';

@Table({ tableName: 'notification_settings' })
export class NotificationSetting extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  id: number;

  @Column({ type: DataType.STRING })
  company_code: string;

  @Column({ type: DataType.STRING })
  feature: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  instant_alert: boolean;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  telegram_alert: boolean;

  @Column({ allowNull: true, type: DataType.STRING })
  telegram_group_id: string | null;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
