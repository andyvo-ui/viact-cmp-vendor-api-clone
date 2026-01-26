import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  Index,
  HasMany,
  HasOne,
} from 'sequelize-typescript';
import { DeviceLatestMeasurement } from './device-latest-measurement.model';
import { getTableName } from '../database.utils';

/**
 * Worker context information
 */
export interface WorkerContext {
  workerName: string;
  phone: string;
  workTrade?: string;
  ContractorID?: string;
  ContractorName?: string;
  Gender?: string;
  Age?: string;
}

/**
 * Smart Monitoring Device model - CIC 14.1HW-SW-001 Push devices data
 */
@Table({
  tableName: getTableName('smart_monitoring_devices'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_site_id',
      fields: ['siteId', 'deviceSn'],
      unique: true,
    },
    {
      name: 'idx_cic_site_id',
      fields: ['cicSiteId', 'deviceSn'],
      unique: true,
    },
    {
      name: 'idx_push_time',
      fields: ['pushTime'],
    },
  ],
})
export class SmartMonitoringDevice extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: 'Auto-incrementing ID',
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Site ID',
  })
  @Index
  siteId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    comment: 'CIC Site ID - either siteId or cicSiteId is required',
  })
  @Index
  cicSiteId: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
    comment: 'Device Serial Number - unique identifier',
  })
  @Index
  deviceSn: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Device Name',
  })
  deviceName: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Push Time (ISO 8601)',
  })
  @Index
  pushTime: Date;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    comment: 'Worker context information',
  })
  context: WorkerContext;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Metadata (imageUrl, zoneId, coordinateSystem, remark)',
  })
  metadata?: {
    imageUrl?: string;
    zoneId?: string;
    coordinateSystem?: string;
    remark?: string;
  };

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => DeviceLatestMeasurement, {
    foreignKey: 'deviceSn',
    sourceKey: 'deviceSn',
    as: 'latestMeasurements',
    constraints: false,
  })
  latestMeasurements?: DeviceLatestMeasurement[];

  @HasOne(() => DeviceLatestMeasurement, {
    foreignKey: 'deviceSn',
    sourceKey: 'deviceSn',
    as: 'deviceStatus',
    constraints: false,
  })
  deviceStatus?: DeviceLatestMeasurement;

  /**
   * Custom JSON serialization
   */
  toJSON() {
    const values = { ...this.get() };
    return values;
  }
}
