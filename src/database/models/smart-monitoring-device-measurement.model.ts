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
 * Measurement data structure
 */
export interface MeasurementData {
  type: string;
  dataType: string;
  value: string;
  unit: string;
}

/**
 * Metadata structure
 */
export interface MeasurementMetadata {
  zoneId?: string;
  coordinateSystem?: string;
}

/**
 * Smart Monitoring Device Measurement model - CIC 14.2HW-SW-002 Push measurements data
 */
@Table({
  tableName: getTableName('smart_monitoring_device_measurements'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_site_id',
      fields: ['siteId'],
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
export class SmartMonitoringDeviceMeasurement extends Model {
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
    comment: 'Measurement type (e.g., heartRate, temperature, systolic, diastolic, battery, signalStrength, location, onlineStatus)',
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
    comment: 'Optional metadata (zoneId, coordinateSystem)',
  })
  metadata: MeasurementMetadata;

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

