import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { EPermitAlertType } from 'src/modules/e-permit/enums/e-permit-alert-type.enum';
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
 * E-Permit Alert model - 20.3SW-PTW-003 Push alerts data
 */
@Table({
  tableName: 'e_permit_alerts',
  timestamps: true,
  indexes: [
    {
      name: 'idx_epa_alert_id',
      unique: true,
      fields: ['alertId'],
    },
    {
      name: 'idx_epa_epermit_id',
      fields: ['epermitId'],
    },
    {
      name: 'idx_epa_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_epa_alert_status',
      fields: ['alertStatus'],
    },
  ],
})
export class EPermitAlert extends Model {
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
    comment: 'E-Permit ID',
  })
  @Index
  epermitId: string;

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
      'Alert Type: 1-Permit expired, 2-Permit expiring soon, 3-Permit not approved, 4-Permit cancelled, 5-Safety violation, 6-Invalid permit access, 7-Others',
  })
  alertType: EPermitAlertType;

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

