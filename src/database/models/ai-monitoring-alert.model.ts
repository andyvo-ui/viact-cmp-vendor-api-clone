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
