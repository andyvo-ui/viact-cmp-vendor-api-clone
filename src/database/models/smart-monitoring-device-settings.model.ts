import { Table, Column, Model, DataType, Index } from 'sequelize-typescript';

@Table({
  tableName: 'smart_monitoring_device_settings',
  timestamps: true,
  underscored: false,
})
export class SmartMonitoringDeviceSettings extends Model {
  @Column({
    type: DataType.STRING(36),
    primaryKey: true,
    comment: 'Settings ID (UUID)',
  })
  id: string;

  @Index('idx_site_id')
  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
    comment: 'Company code (unique per site)',
  })
  siteId: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Enable email alerts',
  })
  alertEmail: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Enable Telegram alerts',
  })
  alertTelegram: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Enable SMS alerts',
  })
  alertSms: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Enable webhook alerts',
  })
  alertWebhook: boolean;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'JSON array of email addresses',
  })
  emails: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Telegram channel ID or username',
  })
  telegramChannel: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'JSON array of phone numbers',
  })
  phoneNumbers: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Webhook endpoint URL',
  })
  webhookUrl: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 10,
    comment: 'Minimum minutes between same alert type',
  })
  alertThrottleMinutes: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'JSON array of enabled alert types (null = all enabled)',
  })
  enabledAlertTypes: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  createdAt: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updatedAt: Date;
}
