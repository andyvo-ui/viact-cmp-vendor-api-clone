import { Table, Column, DataType, Index } from 'sequelize-typescript';
import { ConfinedSpaceAlertType } from 'src/modules/confined-space-monitoring/enums/alert-type.enum';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';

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
export class ConfinedSpaceAlert extends BaseAlert {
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
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601) - when alert was processed',
  })
  handleTime: Date;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };
