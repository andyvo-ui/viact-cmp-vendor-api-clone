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
 * Metadata for Unified devices (others category)
 */
export interface UnifiedDeviceMetadata {
  remark?: string;
}

/**
 * Unified Device model
 * Stores devices with category4S "others"
 */
@Table({
  tableName: getTableName('unified_devices'),
  timestamps: true,
  indexes: [
    {
      name: 'uk_unified_site_id_sn',
      unique: true,
      fields: ['siteId', 'deviceSn'],
    },
    {
      name: 'uk_unified_cic_site_id_sn',
      unique: true,
      fields: ['cicSiteId', 'deviceSn'],
    },
  ],
})
export class UnifiedDevice extends Model {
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
  metadata?: UnifiedDeviceMetadata;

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
