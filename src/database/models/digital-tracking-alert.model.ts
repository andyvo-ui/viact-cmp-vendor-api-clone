import { Table, Column, DataType } from 'sequelize-typescript';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';
import { getTableName } from '../database.utils';

@Table({
  tableName: getTableName('digital_tracking_alerts'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_dts_alert_id',
      unique: true,
      fields: ['alertId'],
    },
    {
      name: 'idx_dts_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_dts_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_dts_alert_status',
      fields: ['alertStatus'],
    },
  ],
})
export class DigitalTrackingAlert extends BaseAlert {
  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601) - when alert was processed',
  })
  handleTime: Date;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };
