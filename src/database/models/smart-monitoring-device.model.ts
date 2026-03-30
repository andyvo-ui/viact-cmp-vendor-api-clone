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

  // Smart Watch specific columns (added 2026-03-30)
  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Device description',
  })
  description?: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
    defaultValue: 'blue',
    comment: 'UI display color',
  })
  color?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    defaultValue: 'smart_watch',
    comment: 'Device type',
  })
  type?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    comment: 'Device mode',
  })
  mode?: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Location/zone ID',
  })
  location_id?: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Location timeout value',
  })
  location_timeout?: number;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
    defaultValue: 'minutes',
    comment: 'Timeout unit',
  })
  location_timeout_unit?: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: 10,
    comment: 'Health event timeout (minutes)',
  })
  health_event_timeout?: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Boundary check status (JSON)',
  })
  in_boundary?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Restricted zone data (JSON array)',
  })
  restricted_zones?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Safety zone data (JSON array)',
  })
  safety_zones?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    comment: 'Latest event type',
  })
  latest_event?: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
    comment: 'Device status: ACTIVE/IDLE/INACTIVE',
  })
  computed_status?: string;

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
