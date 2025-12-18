import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { ConfinedSpaceAlertType } from 'src/modules/confined-space-monitoring/enums/alert-type.enum';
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
 * Confined Space Alert model - CIC 18.3HW-GD-003 Push alerts data
 */
@Table({
  tableName: 'confined_space_alerts',
  timestamps: true,
  indexes: [
    {
      name: 'idx_csa_alert_id',
      unique: true,
      fields: ['alertId'],
    },
    {
      name: 'idx_csa_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_csa_cic_site_id',
      fields: ['cicSiteId'],
    },
  ],
})
export class ConfinedSpaceAlert extends Model {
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
    type: DataType.INTEGER,
    allowNull: false,
    comment:
      'Alert Type: 1-Humidity, 2-Temperature, 3-CO, 4-CO2, 5-O2, 6-HCHO, 7-TVOC, 8-PM25, 9-PM10, 10-H2S, 11-CH4, 9999-Others',
  })
  alertType: ConfinedSpaceAlertType;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    comment: 'Alert Message in multiple languages (en-HK, zh-HK, zh-CN)',
  })
  alertMessage: AlertMessage;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Alert Time (ISO 8601)',
  })
  @Index
  alertTime: Date;

  @Column({
    type: DataType.DOUBLE,
    allowNull: false,
    comment: 'Alert Number (measured value)',
  })
  alertNum: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
    comment: 'Alert Threshold - Upper Limit',
  })
  thresholdMax: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
    comment: 'Alert Threshold - Lower Limit',
  })
  thresholdMin: number;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (notifyRecipient)',
  })
  metadata: AlertMetadata;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Video URL (mp4/avi/wmv/rmvb) - CIC 18.4HW-GD-004',
  })
  videoUrl: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Video Upload Time (ISO 8601) - CIC 18.4HW-GD-004',
  })
  videoUploadedAt: Date;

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
