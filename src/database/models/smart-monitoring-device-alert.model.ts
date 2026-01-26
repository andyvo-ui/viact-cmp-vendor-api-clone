import { Table, Column, DataType, Index, BelongsTo } from 'sequelize-typescript';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';
import { SmartMonitoringDevice } from './smart-monitoring-device.model';
import { getTableName } from '../database.utils';

/**
 * Smart Monitoring Device Alert model
 */
@Table({
  tableName: getTableName('smart_monitoring_device_alerts'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_site_id',
      unique: true,
      fields: ['siteId', 'alertId'],
    },
    {
      name: 'idx_cic_site_id',
      unique: true,
      fields: ['cicSiteId', 'alertId'],
    },
    {
      name: 'idx_push_time',
      fields: ['pushTime'],
    },
    {
      name: 'idx_alert_time',
      fields: ['alertTime'],
    },
    {
      name: 'idx_alert_type',
      fields: ['alertType'],
    },
    {
      name: 'idx_alert_level',
      fields: ['alertLevel'],
    },
    {
      name: 'idx_device_sn_alert_time',
      fields: ['deviceSn', 'alertTime'],
    },
  ],
})
export class SmartMonitoringDeviceAlert extends BaseAlert {
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Alert value. When alertType is 1, 2, 5, or 7, it is not empty.',
  })
  alertNum: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601), Required when the status is processed',
  })
  handleTime?: Date;

  @BelongsTo(() => SmartMonitoringDevice, {
    foreignKey: 'deviceSn',
    targetKey: 'deviceSn',
    as: 'device',
    constraints: false,
  })
  device?: SmartMonitoringDevice;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };
