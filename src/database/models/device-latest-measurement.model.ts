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

@Table({
  tableName: getTableName('device_latest_measurements'),
  timestamps: true,
  indexes: [
    {
      name: 'uniq_device_latest_measurement',
      unique: true,
      fields: ['siteId', 'deviceSn', 'category4S', 'measurementType'],
    },
  ],
})
export class DeviceLatestMeasurement extends Model {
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
    type: DataType.STRING(100),
    allowNull: false,
    comment: 'Category 4S type code',
  })
  @Index
  category4S: string;

  @Index
  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    comment: 'Measurement type (e.g., heartRate, temperature, windSpeed)',
  })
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
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata for latest measurement',
  })
  metadata: Record<string, unknown> | null;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

