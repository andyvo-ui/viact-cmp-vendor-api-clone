import { BelongsTo, Column, DataType, Table } from 'sequelize-typescript';
import { BaseAlert } from './base-alert.model';
import { MobilePlantDevice } from './mobile-plant-device.model';
import { getTableName } from '../database.utils';

/**
 * Mobile Plant Device Alert model
 *
 * This model reuses the underlying `ai_monitoring_device_alerts` table but
 * provides a logical separation for Mobile Plant specific usage.
 */
@Table({
  tableName: getTableName('mobile_plant_alerts'),
  timestamps: true,
})
export class MobilePlantDeviceAlert extends BaseAlert {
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

  @BelongsTo(() => MobilePlantDevice, {
    foreignKey: 'deviceSn',
    targetKey: 'deviceSn',
    as: 'device',
    constraints: false,
  })
  device?: MobilePlantDevice;
}
