import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index, HasMany, HasOne } from 'sequelize-typescript';
import { LocationType } from 'src/modules/confined-space-monitoring/enums/location-type.enum';
import { DeviceLatestMeasurement } from './device-latest-measurement.model';
import { getTableName } from '../database.utils';

/**
 * Metadata for confined space device
 */
export interface ConfinedSpaceDeviceMetadata {
  locationUrl?: string;
  planX?: string;
  planY?: string;
}

/**
 * Confined Space Device model - CIC 18.1HW-GD-001 Push devices data
 */
@Table({
  tableName: getTableName('confined_space_devices'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_cs_device_sn',
      unique: true,
      fields: ['siteId', 'deviceSn'],
    },
    {
      name: 'idx_cs_device_sn',
      unique: true,
      fields: ['cicSiteId', 'deviceSn'],
    },
    {
      name: 'idx_cs_cic_site_id',
      fields: ['cicSiteId'],
    },
  ],
})
export class ConfinedSpaceDevice extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: 'Auto-incrementing ID',
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Site ID - either siteId or cicSiteId is required',
  })
  @Index
  siteId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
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
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Space Name',
  })
  spaceName: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Push Time (ISO 8601)',
  })
  @Index
  pushTime: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
  })
  locationType: LocationType;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (locationUrl, planX, planY)',
  })
  metadata: ConfinedSpaceDeviceMetadata;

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
