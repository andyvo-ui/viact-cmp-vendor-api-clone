import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  Index,
} from 'sequelize-typescript';
import { getTableName } from '../database.utils';

/**
 * Measurement metadata structure
 */
export interface MobilePlantMeasurementMetadata {
  coordinateSystem?: string;
  zoneId?: string;
}

/**
 * Mobile Plant Measurement model - 15.2HW-MP-002 Push measurements data
 */
@Table({
  tableName: getTableName('mobile_plant_measurements'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_push_time',
      fields: ['pushTime'],
    },
    {
      name: 'idx_measurement_type',
      fields: ['measurementType'],
    },
    {
      name: 'idx_device_sn_push_time',
      fields: ['deviceSn', 'pushTime'],
    },
    {
      name: 'idx_observed_at',
      fields: ['observedAt'],
    },
  ],
})
export class MobilePlantMeasurement extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: 'Auto-incrementing ID',
  })
  id: number;

  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    comment: 'CIC Site ID',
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
    type: DataType.DATE,
    allowNull: false,
    comment: 'Push Time (ISO 8601)',
  })
  @Index
  pushTime: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Observed Time (ISO 8601) - when the measurement was actually observed',
  })
  @Index
  observedAt: Date;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    comment: 'Measurement type (e.g., location, onlineStatus, workingStatus)',
  })
  @Index
  measurementType: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    comment: 'Data type (String, Number, Integer)',
  })
  dataType: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    comment: 'Measurement value (stored as string, converted by dataType)',
  })
  value: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    comment: 'Unit of measurement',
  })
  unit: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (coordinateSystem, zoneId)',
  })
  metadata: MobilePlantMeasurementMetadata;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /**
   * Custom JSON serialization
   */
  toJSON() {
    const values = { ...this.get() };
    return values;
  }
}

