import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { EPermitStatus } from 'src/modules/e-permit/enums/e-permit-status.enum';
import { getTableName } from '../database.utils';

/**
 * E-Permit model - 20.1SW-PTW-001 Push E-Permit data
 * Manages electronic permit-to-work data for high-risk activities
 */
@Table({
  tableName: getTableName('e_permits'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_epermit_id_unique',
      unique: true,
      fields: ['cicSiteId', 'epermitId'],
    },
    {
      name: 'idx_epermit_cic_site_id',
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_epermit_status',
      fields: ['status'],
    },
    {
      name: 'idx_epermit_expiration',
      fields: ['expirationTime'],
    },
  ],
})
export class EPermit extends Model {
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
    comment: 'CIC Site ID - required for data partitioning by organization',
  })
  @Index
  cicSiteId: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'E-permit ID - unique identifier for the permit',
  })
  @Index
  epermitId: string;

  @Column({
    type: DataType.STRING(500),
    allowNull: false,
    comment: 'E-permit Name',
  })
  epermitName: string;

  @Column({
    type: DataType.STRING(1000),
    allowNull: false,
    comment: 'PDF file URL',
  })
  epermitUrl: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Status: 1-Applied for, 2-Under approval, 3-Effective, 4-Cancelled, 5-Expired but not cancelled',
  })
  @Index
  status: EPermitStatus;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Expiration Time (ISO 8601)',
  })
  @Index
  expirationTime: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Create Time (ISO 8601)',
  })
  createTime: Date;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata for e-permit',
  })
  metadata?: Record<string, any>;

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

