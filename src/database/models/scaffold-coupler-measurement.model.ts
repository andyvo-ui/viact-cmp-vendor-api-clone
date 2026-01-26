import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { getTableName } from '../database.utils';

/**
 * Scaffold Coupler Measurement model - CIC 23.2HW-SCF-002 Push measurements data
 */
@Table({
  tableName: getTableName('scaffold_coupler_measurements'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_scm_device_sn',
      fields: ['deviceSn'],
    },
    {
      name: 'idx_scm_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_scm_observed_at',
      fields: ['observedAt'],
    },
  ],
})
export class ScaffoldCouplerMeasurement extends Model {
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
    comment: 'Measurement Type: location, onlineStatus, battery, etc.',
  })
  @Index
  measurementType: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    comment: 'Data Type: String, Number, Integer',
  })
  dataType: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    comment: 'Measurement Value (stored as string, converted by dataType)',
  })
  value: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
    comment: 'Unit of measurement',
  })
  unit: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}


