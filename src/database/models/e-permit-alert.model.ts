import { Table, Column, DataType, Index } from 'sequelize-typescript';
import { EPermitAlertType } from 'src/modules/e-permit/enums/e-permit-alert-type.enum';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';
import { getTableName } from '../database.utils';

/**
 * E-Permit Alert model - 20.3SW-PTW-003 Push alerts data
 */
@Table({
  tableName: getTableName('e_permit_alerts'),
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
export class EPermitAlert extends BaseAlert {
  @Column({
    type: DataType.VIRTUAL,
    comment: 'Device Serial Number - not used for E-Permit alerts (excluded from database)',
  })
  deviceSn: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'E-Permit ID',
  })
  @Index
  epermitId: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601) - when alert was processed',
  })
  handleTime: Date;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };
