import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';

export interface ScaffoldCouplerAlertMessage {
  'en-HK': string;
  'zh-HK': string;
  'zh-CN': string;
}

export interface ScaffoldCouplerNotifyRecipient {
  StaffID?: string;
  name?: string;
  phone?: string;
}

export interface ScaffoldCouplerAlertMetadata {
  notifyRecipient?: ScaffoldCouplerNotifyRecipient;
}

/**
 * Scaffold Coupler Alert model
 * 23.3HW-SCF-003 Push alerts data
 * 23.4HW-SCF-004 Push alert handling status
 */
@Table({
  tableName: 'scaffold_coupler_alerts',
  timestamps: true,
  indexes: [
    {
      name: 'idx_scf_alert_id',
      unique: true,
      fields: ['alertId'],
    },
    {
      name: 'idx_scf_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_scf_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_scf_alert_status',
      fields: ['alertStatus'],
    },
  ],
})
export class ScaffoldCouplerAlert extends Model {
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
    comment: 'Alert Type (Scaffold Coupler specific taxonomy)',
  })
  alertType: number;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    comment: 'Alert Message in multiple languages (en-HK, zh-HK, zh-CN)',
  })
  alertMessage: ScaffoldCouplerAlertMessage;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (notifyRecipient)',
  })
  metadata: ScaffoldCouplerAlertMetadata;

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
}


