import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  Index,
  HasMany,
} from 'sequelize-typescript';
import { DeviceLatestMeasurement } from './device-latest-measurement.model';
import { getTableName } from '../database.utils';

/**
 * Metadata for AI Monitoring devices
 */
export interface AiMonitoringDeviceMetadata {
  remark?: string;
  streamUrl?: string;
  subStreamUrl?: string;
  rtmpUrl?: string;
  locationDesc?: string;
}

/**
 * AI Monitoring Device model - 17.1HW-AC-001 Push devices data
 */
@Table({
  tableName: getTableName('ai_monitoring_devices'),
  timestamps: true,
  indexes: [
    {
      name: 'uk_ai_monitoring_site_id_sn',
      unique: true,
      fields: ['siteId', 'deviceSn'],
    },
    {
      name: 'uk_ai_monitoring_cic_site_id_sn',
      unique: true,
      fields: ['cicSiteId', 'deviceSn'],
    },
  ],
})
export class AiMonitoringDevice extends Model {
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
  cicSiteId?: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Device Serial Number',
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
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Machine ID',
  })
  @Index
  machineId: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Machine Type',
  })
  machineType?: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Push Time (ISO 8601)',
  })
  @Index
  pushTime: Date;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata: { remark, streamUrl, subStreamUrl, rtmpUrl, locationDesc }',
  })
  metadata?: AiMonitoringDeviceMetadata;

  // --- Monitor-compatible fields ---

  @Column({ type: DataType.STRING(255), allowNull: true })
  snapshot?: string;

  @Column({ type: DataType.DATE, allowNull: true })
  snapshotCreatedAt?: Date;

  @Column({ type: DataType.STRING(255), allowNull: true })
  type?: string;

  @Column({ type: DataType.STRING(255), allowNull: true, defaultValue: 'blue' })
  color?: string;

  @Column({ type: DataType.STRING(255), allowNull: true, defaultValue: 'online' })
  status?: string;

  @Column({ type: DataType.TEXT, allowNull: true, comment: 'JSON array of engine IDs' })
  engines?: string;

  @Column({ type: DataType.TEXT, allowNull: true, comment: 'JSON array' })
  enginesRequireApproval?: string;

  @Column({ type: DataType.TEXT, allowNull: true, comment: 'JSON array of zone objects' })
  zone?: string;

  @Column({ type: DataType.TEXT, allowNull: true, comment: 'JSON array' })
  pendingEngines?: string;

  @Column({ type: DataType.TEXT, allowNull: true, comment: 'JSON object' })
  config?: string;

  @Column({ type: DataType.TEXT, allowNull: true, comment: 'JSON object' })
  graph?: string;

  @Column({ type: DataType.TEXT, allowNull: true, comment: 'JSON array' })
  rule?: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  seqNoFormat?: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description?: string;

  @Column({ type: DataType.BOOLEAN, allowNull: true, defaultValue: false })
  isThermalCamera?: boolean;

  @Column({ type: DataType.BOOLEAN, allowNull: true, defaultValue: false })
  isVideo?: boolean;

  @Column({ type: DataType.BOOLEAN, allowNull: true, defaultValue: false })
  isDroneVideo?: boolean;

  @Column({ type: DataType.STRING(255), allowNull: true })
  cameraIdentification?: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  platformDeviceId?: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  batteryMonitoringDeviceSn?: string;

  @Column({ type: DataType.FLOAT, allowNull: true })
  batteryPercentage?: number;

  @Column({ type: DataType.FLOAT, allowNull: true })
  batteryThreshold?: number;

  // --- Timestamps ---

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

  toJSON() {
    const values = { ...this.get() };
    return values;
  }
}
