import { Table, Column, DataType } from 'sequelize-typescript';
import { BaseAlert, AlertMessage, AlertMetadata } from './base-alert.model';
import { getTableName } from '../database.utils';

@Table({
  tableName: getTableName('mewp_alerts'),
  timestamps: true,
  indexes: [
    {
      name:'idx_mewp_alert_time',
      fields: ['siteId', 'alertTime', 'id'],
    },
    {
      name:'idx_mewp_alert_status_type_time',
      fields: ['siteId', 'alertStatus', 'alertTime', 'id'],
    },
    {
      name:'idx_mewp_alert_status_type_time',
      fields: ['siteId', 'alertStatus', 'alertType', 'alertTime', 'id'],
    },
    {
      name: 'idx_mewp_cic_site_id',
      fields: ['cicSiteId'],
    },
  ],
})
export class MewpAlert extends BaseAlert {
  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Handle Time (ISO 8601) - when alert was processed',
  })
  handleTime: Date;
}

// Re-export interfaces for backward compatibility
export type { AlertMessage, AlertMetadata };


