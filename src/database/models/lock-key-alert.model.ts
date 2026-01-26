import { Table, Column, DataType, BelongsTo } from 'sequelize-typescript';
import { LockKeyAlertType } from 'src/modules/lock-key-system/enums/alert-type.enum';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';
import { LockKeyDevice } from './lock-key-device.model';
import { getTableName } from '../database.utils';

/**
 * Lock & Key Alert model - CIC 19.3HW-ELK-003 Push alerts data
 */
@Table({
  tableName: getTableName('lock_key_alerts'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_lka_alert_id',
      unique: true,
      fields: ['alertId'],
    },
    {
      name: 'idx_lka_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_lka_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_lka_alert_status',
      fields: ['alertStatus'],
    },
  ],
})
export class LockKeyAlert extends BaseAlert {
  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601) - when alert was processed',
  })
  handleTime: Date;

  @BelongsTo(() => LockKeyDevice, {
    foreignKey: 'deviceSn',
    targetKey: 'deviceSn',
    as: 'device',
    constraints: false,
  })
  device?: LockKeyDevice;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };

