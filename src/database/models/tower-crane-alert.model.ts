import { BelongsTo, Column, DataType, Table } from 'sequelize-typescript';
import { TowerCraneDevice } from './tower-crane-device.model';
import { BaseAlert } from './base-alert.model';
import { getTableName } from '../database.utils';

/**
 * Tower Crane Device Alert model
 *
 * This model reuses the underlying `ai_monitoring_device_alerts` table but
 * provides a logical separation for Tower Crane specific usage.
 */
@Table({
  tableName: getTableName('tower_crane_alerts'),
  timestamps: true,
})
export class TowerCraneDeviceAlert extends BaseAlert {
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

  @BelongsTo(() => TowerCraneDevice, {
    foreignKey: 'deviceSn',
    targetKey: 'deviceSn',
    constraints: false,
    as: 'device',
  })
  device?: TowerCraneDevice;
}
