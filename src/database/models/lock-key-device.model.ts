import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index, HasMany } from 'sequelize-typescript';
import { LocationType } from 'src/modules/lock-key-system/enums/location-type.enum';
import { LockType } from 'src/modules/lock-key-system/enums/lock-type.enum';
import { LockState } from 'src/modules/lock-key-system/enums/lock-state.enum';
import { DeviceLatestMeasurement } from './device-latest-measurement.model';
import { getTableName } from '../database.utils';

/**
 * Metadata for lock & key device
 */
export interface LockKeyDeviceMetadata {
  locationUrl?: string;
  planX?: string;
  planY?: string;
  longitude?: number;
  latitude?: number;
  locationDesc?: string;
}

/**
 * Lock & Key Device model - CIC 19.1HW-ELK-001 Push devices data
 */
@Table({
  tableName: getTableName('lock_key_devices'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_lk_device_sn_site',
      unique: true,
      fields: ['siteId', 'deviceSn'],
    },
    {
      name: 'idx_lk_device_sn_cic',
      unique: true,
      fields: ['cicSiteId', 'deviceSn'],
    },
    {
      name: 'idx_lk_cic_site_id',
      fields: ['cicSiteId'],
    },
  ],
})
export class LockKeyDevice extends Model {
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
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Lock Type: 1-WiFi Lock, 2-Bluetooth Lock, 3-4G Lock, 4-LoRa Lock, 5-Other Lock',
  })
  lockType: LockType;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment:
      'Device State: 1-Binding in progress (Normal use), 2-Disabled, 3-Idle (Available and idle)',
  })
  blnState: LockState;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
  })
  locationType: LocationType;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (locationUrl, planX, planY, longitude, latitude, locationDesc)',
  })
  metadata: LockKeyDeviceMetadata;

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

  /**
   * Custom JSON serialization
   */
  toJSON() {
    const values = { ...this.get() };
    return values;
  }
}

