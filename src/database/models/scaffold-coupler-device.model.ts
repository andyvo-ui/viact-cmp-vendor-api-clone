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
 * Scaffold Coupler Device model
 *
 * Stores scaffold coupler monitoring devices for 23.1HW-SCF-001 Push devices data.
 */
@Table({
  tableName: getTableName('scaffold_coupler_devices'),
  timestamps: true,
  indexes: [
    {
      name: 'uk_scaffold_coupler_cic_site_id_sn',
      unique: true,
      fields: ['cicSiteId', 'deviceSn'],
    },
    {
      name: 'idx_scaffold_coupler_site_id',
      fields: ['siteId'],
    },
    {
      name: 'idx_scaffold_coupler_cic_site_id',
      fields: ['cicSiteId'],
    },
  ],
})
export class ScaffoldCouplerDevice extends Model {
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
    comment: 'Site ID',
  })
  @Index
  siteId?: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    comment: 'CIC Site ID (must not be null)',
  })
  @Index
  cicSiteId: number;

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
    comment: 'Expiration Time (ISO 8601)',
  })
  expirationTime: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Device Type: 1-binary, 2-qizai, 3-drawcord',
  })
  deviceType: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Device orientation (east, south, west, north)',
  })
  direction: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Location description',
  })
  locationDesc: string;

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
}


