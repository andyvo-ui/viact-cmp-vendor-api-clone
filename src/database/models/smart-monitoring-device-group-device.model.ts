import { Table, Column, Model, DataType, ForeignKey, BelongsTo, Index } from 'sequelize-typescript';
import { SmartMonitoringDevice } from './smart-monitoring-device.model';
import { SmartMonitoringDeviceGroup } from './smart-monitoring-device-group.model';

@Table({
  tableName: 'smart_monitoring_device_group_devices',
  timestamps: true,
  underscored: false,
})
export class SmartMonitoringDeviceGroupDevice extends Model {
  @Index('idx_device_sn')
  @ForeignKey(() => SmartMonitoringDevice)
  @Column({
    type: DataType.STRING(255),
    primaryKey: true,
    allowNull: false,
    comment: 'Device serial number (with SM. prefix)',
  })
  deviceSn: string;

  @Index('idx_group_id')
  @ForeignKey(() => SmartMonitoringDeviceGroup)
  @Column({
    type: DataType.STRING(36),
    primaryKey: true,
    allowNull: false,
    comment: 'Group ID',
  })
  groupId: string;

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
  @BelongsTo(() => SmartMonitoringDevice)
  device: SmartMonitoringDevice;

  @BelongsTo(() => SmartMonitoringDeviceGroup)
  group: SmartMonitoringDeviceGroup;
}
