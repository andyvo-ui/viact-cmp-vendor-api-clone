import { Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';

/**
 * Alert message structure with multilingual support
 * Supports any number of languages using language codes as keys
 */
export interface AlertMessage {
  [key: string]: string;
}

/**
 * Notify recipient structure
 */
export interface NotifyRecipient {
  StaffID?: string;
  name?: string;
  phone?: string;
}

/**
 * Alert metadata structure
 */
export interface AlertMetadata {
  notifyRecipient?: NotifyRecipient;
  triggerPersonnel?: string;
  imageUrl?: string;
}

/**
 * Base Alert Model
 * Contains common fields shared by all alert models
 */
export abstract class BaseAlert extends Model {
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
    comment: 'Site ID - either siteId or cicSiteId is required (varies by model)',
  })
  @Index
  siteId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    comment: 'CIC Site ID - either siteId or cicSiteId is required (varies by model)',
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
    comment: 'Unique Alert ID',
  })
  @Index
  alertId: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Alert Type (string, varies by category)',
  })
  @Index
  alertType: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Alert number',
  })
  alertNum: number;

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
    comment: 'Alert message object with multilingual support (supports any language code as key)',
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
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: 'Handle status (0-Unprocessed, 1-Processing, 2-Processed)',
  })
  alertStatus: number;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (notifyRecipient, triggerPersonnel, imageUrl)',
  })
  metadata: AlertMetadata;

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
