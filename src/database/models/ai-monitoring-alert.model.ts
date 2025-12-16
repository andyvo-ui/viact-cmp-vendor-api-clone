import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  Index,
} from 'sequelize-typescript';

/**
 * Alert message structure with multilingual support
 */
export interface AiAlertMessage {
  'zh-CN': string;
  'zh-HK': string;
  'en-HK': string;
}

/**
 * Notify recipient structure
 */
export interface AiNotifyRecipient {
  StaffID?: string;
  name?: string;
  phone?: string;
}

/**
 * Alert metadata structure
 */
export interface AiAlertMetadata {
  notifyRecipient?: AiNotifyRecipient;
  triggerPersonnel?: string;
  imageUrl?: string;
}

/**
 * AI Monitoring Device Alert model
 * API 17.3HW-AC-003 Push alerts data
 */
@Table({
  tableName: 'ai_monitoring_device_alerts',
  timestamps: true,
  indexes: [
    {
      name: 'idx_ai_alert_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_ai_alert_site_id',
      fields: ['siteId'],
    },
    {
      name: 'idx_ai_alert_cic_site_id',
      fields: ['cicSiteId'],
    }
  ],
})
export class AiMonitoringDeviceAlert extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: 'Auto-incrementing ID',
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Site ID',
  })
  @Index
  siteId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: true,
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
  @Index
  pushTime: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
    comment: 'The unique number of the alert',
  })
  @Index
  alertId: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Alert Type (1-17)',
  })
  @Index
  alertType: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Alert Level (0-Notification, 1-Major, 2-Critical)',
  })
  @Index
  alertLevel: number;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    comment: 'Alert message object with multilingual support (zh-CN, zh-HK, en-HK)',
  })
  alertMessage: AiAlertMessage;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Alert Time (ISO 8601)',
  })
  @Index
  alertTime: Date;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (notifyRecipient, triggerPersonnel, imageUrl)',
  })
  metadata: AiAlertMetadata;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
    comment: 'Video URL of alert (mp4/avi/wmv/rmvb)',
  })
  videoUrl: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Video upload time (ISO 8601)',
  })
  videoUploadedAt: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: 'Handle status (0-Unprocessed, 1-Processing, 2-Processed)',
  })
  alertStatus: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601), Required when the status is processed',
  })
  handleTime?: Date;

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

