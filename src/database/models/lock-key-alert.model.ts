import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { LockKeyAlertType } from 'src/modules/lock-key-system/enums/alert-type.enum';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';

/**
 * Alert message in multiple languages
 */
export interface AlertMessage {
  'en-HK': string;
  'zh-HK': string;
  'zh-CN': string;
}

/**
 * Notify recipient information
 */
export interface NotifyRecipient {
  StaffID?: string;
  name?: string;
  phone?: string;
}

/**
 * Alert metadata
 */
export interface AlertMetadata {
  notifyRecipient?: NotifyRecipient;
}

/**
 * Lock & Key Alert model - CIC 19.3HW-ELK-003 Push alerts data
 */
@Table({
  tableName: 'lock_key_alerts',
  timestamps: true,
  indexes: [
    {
      name: 'idx_lka_alert_id',
      unique: true,
      fields: ['alertId'],
    },
    {
      name: 'idx_lka_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_lka_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_lka_alert_status',
      fields: ['alertStatus'],
    },
  ],
})
export class LockKeyAlert extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: 'Auto-incrementing ID',
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Site ID - either siteId or cicSiteId is required',
  })
  @Index
  siteId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    comment: 'CIC Site ID - either siteId or cicSiteId is required',
  })
  @Index
  cicSiteId: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Device Serial Number',
  })
  @Index
  deviceSn: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Push Time (ISO 8601)',
  })
  pushTime: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
    comment: 'Unique Alert ID',
  })
  @Index
  alertId: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Alert Level: 0-Notification, 1-Major, 2-Critical',
  })
  @Index
  alertLevel: AlertLevel;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Alert Time (ISO 8601)',
  })
  @Index
  alertTime: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment:
      'Alert Type: 1-Low battery, 2-Not locked long time, 3-Lock rod/rope damaged, 4-Failed to unlock, 5-Shell damage, 6-Lock rod damaged, 7-Cover opened, 8-Motor abnormal, 9-Others',
  })
  alertType: LockKeyAlertType;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    comment: 'Alert Message in multiple languages (en-HK, zh-HK, zh-CN)',
  })
  alertMessage: AlertMessage;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (notifyRecipient)',
  })
  metadata: AlertMetadata;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Alert Status: 0-Unprocessed, 1-Processing, 2-Processed',
  })
  @Index
  alertStatus: AlertStatus;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601) - when alert was processed',
  })
  handleTime: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /**
   * Custom JSON serialization
   */
  toJSON() {
    const values = { ...this.get() };
    return values;
  }
}

