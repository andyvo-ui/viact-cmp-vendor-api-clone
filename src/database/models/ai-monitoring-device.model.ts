import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  Index,
} from 'sequelize-typescript';

/**
 * Metadata for AI Monitoring devices
 */
export interface AiMonitoringDeviceMetadata {
  remark?: string;
  streamUrl?: string;
  locationDesc?: string;
}

/**
 * AI Monitoring Device model - 17.1HW-AC-001 Push devices data
 */
@Table({
  tableName: 'ai_monitoring_devices',
  timestamps: true,
  indexes: [
    {
      name: 'uk_ai_monitoring_site_cic_sn',
      unique: true,
      fields: ['siteId', 'cicSiteId', 'deviceSn'],
    },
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
    {
      name: 'idx_ai_monitoring_machine_id',
      fields: ['machineId'],
    },
    {
      name: 'idx_ai_monitoring_site_id',
      fields: ['siteId'],
    },
    {
      name: 'idx_ai_monitoring_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_ai_monitoring_push_time',
      fields: ['pushTime'],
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
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Machine Type',
  })
  machineType?: number;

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
    comment: 'Optional metadata about the device',
  })
  metadata?: AiMonitoringDeviceMetadata;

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


