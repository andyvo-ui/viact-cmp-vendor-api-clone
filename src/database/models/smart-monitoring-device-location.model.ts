import { Table, Column, Model, DataType, Index } from 'sequelize-typescript';

@Table({
  tableName: 'smart_monitoring_device_locations',
  timestamps: true,
  underscored: false,
})
export class SmartMonitoringDeviceLocation extends Model {
  @Column({
    type: DataType.STRING(255),
    primaryKey: true,
    comment: 'Location ID',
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
    comment: 'Location name',
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Location description',
  })
  description: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Device limit per location',
  })
  deviceLimit: number;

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
}
