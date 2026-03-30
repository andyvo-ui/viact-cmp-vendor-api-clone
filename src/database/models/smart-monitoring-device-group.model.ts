import { Table, Column, Model, DataType, HasMany, BelongsToMany, Index } from 'sequelize-typescript';
import { SmartMonitoringDevice } from './smart-monitoring-device.model';
import { SmartMonitoringDeviceGroupDevice } from './smart-monitoring-device-group-device.model';

@Table({
  tableName: 'smart_monitoring_device_groups',
  timestamps: true,
  underscored: false,
})
export class SmartMonitoringDeviceGroup extends Model {
  @Column({
    type: DataType.STRING(36),
    primaryKey: true,
    comment: 'Group ID (UUID)',
  })
  id: string;

  @Index('idx_site_id')
  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Company code',
  })
  siteId: string;

  @Index('idx_name')
  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Group name',
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Group description',
  })
  description: string;

  @Index('idx_is_deleted')
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Soft delete flag',
  })
  isDeleted: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  createdAt: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updatedAt: Date;

  // Associations
  @BelongsToMany(() => SmartMonitoringDevice, () => SmartMonitoringDeviceGroupDevice)
  devices: SmartMonitoringDevice[];

  @HasMany(() => SmartMonitoringDeviceGroupDevice)
  groupDevices: SmartMonitoringDeviceGroupDevice[];
}
