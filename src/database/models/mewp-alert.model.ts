import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { MewpAlertType } from 'src/modules/mewp-sgd/enums/mewp-alert-type.enum';

export interface MewpAlertMessage {
  'en-HK': string;
  'zh-HK': string;
  'zh-CN': string;
}

export interface MewpNotifyRecipient {
  StaffID?: string;
  name?: string;
  phone?: string;
}

export interface MewpAlertMetadata {
  notifyRecipient?: MewpNotifyRecipient;
}

@Table({
  tableName: 'mewp_alerts',
  timestamps: true,
  indexes: [
    {
      name: 'idx_mewp_alert_id',
      unique: true,
      fields: ['alertId'],
    },
    {
      name: 'idx_mewp_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_mewp_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_mewp_alert_status',
      fields: ['alertStatus'],
    },
  ],
})
export class MewpAlert extends Model {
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
    comment: 'CIC Site ID - required for data partitioning',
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
    
    comment: 'Alert Type: 1-Low battery, 2-Any obstacles around and above the MEWP, 3-Stop at top, 4-Others',
  })
  alertType: MewpAlertType;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    comment: 'Alert Message in multiple languages (en-HK, zh-HK, zh-CN)',
  })
  alertMessage: MewpAlertMessage;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (notifyRecipient)',
  })
  metadata: MewpAlertMetadata;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: AlertStatus.UNPROCESSED,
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

  toJSON(): Record<string, unknown> {
    const values = { ...this.get() };
    return values;
  }
}


