import { Table, Column, DataType, BelongsTo } from 'sequelize-typescript';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';
import { AiMonitoringDevice } from './ai-monitoring-device.model';
import { getTableName } from '../database.utils';

/**
 * AI Monitoring Device Alert model
 * API 17.3HW-AC-003 Push alerts data
 */
@Table({
  tableName: getTableName('ai_monitoring_device_alerts'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_ai_alert_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_ai_alert_site_id',
      unique: true,
      fields: ['siteId', 'alertId'],
    },
    {
      name: 'idx_ai_alert_cic_site_id',
      unique: true,
      fields: ['cicSiteId', 'alertId'],
    },
  ],
})
export class AiMonitoringDeviceAlert extends BaseAlert {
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
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601), Required when the status is processed',
  })
  handleTime?: Date;

  // -------------------------------------------------------------------------
  // ECMP Detection-compatible fields (added for /api/detection migration)
  // -------------------------------------------------------------------------

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Dynamic detection attributes (GPS, counts, etc.) — maps to ECMP detection.attributes',
  })
  attributes?: object;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Zone polygon data — maps to ECMP detection.zone',
  })
  zone?: object;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Sequence number — maps to ECMP detection.seq_no',
  })
  seqNo?: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
    defaultValue: 'completed',
    comment: 'Processing pipeline status — maps to ECMP detection.status',
  })
  detectionStatus?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Approval/rejection reason — maps to ECMP detection.reason',
  })
  reason?: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: true,
    comment: 'Read status — maps to ECMP detection.unread',
  })
  unread?: boolean;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Username who approved — maps to ECMP detection.approved_by',
  })
  approvedBy?: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Detection category — maps to ECMP detection.type',
  })
  detectionType?: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'OCR license plate result — maps to ECMP detection.license_plate',
  })
  licensePlate?: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: false,
    comment: 'Cover/lid closed status — maps to ECMP detection.cover_closed',
  })
  coverClosed?: boolean;

  @BelongsTo(() => AiMonitoringDevice, {
    foreignKey: 'deviceSn',
    targetKey: 'deviceSn',
    constraints: false,
    as: 'device',
  })
  device?: AiMonitoringDevice;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };
