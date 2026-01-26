import { Table, Column, DataType, BelongsTo } from 'sequelize-typescript';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';
import { ScaffoldCouplerDevice } from './scaffold-coupler-device.model';
import { getTableName } from '../database.utils';

/**
 * Scaffold Coupler Alert model
 * 23.3HW-SCF-003 Push alerts data
 * 23.4HW-SCF-004 Push alert handling status
 */
@Table({
  tableName: getTableName('scaffold_coupler_alerts'),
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
export class ScaffoldCouplerAlert extends BaseAlert {
  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601) - when alert was processed',
  })
  handleTime: Date;

  @BelongsTo(() => ScaffoldCouplerDevice, {
    foreignKey: 'deviceSn',
    targetKey: 'deviceSn',
    as: 'device',
    constraints: false,
  })
  device?: ScaffoldCouplerDevice;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };


