import { Op } from 'sequelize';
import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  Index,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';

/**
 * Address structure for organization location details
 */
export interface AddressInfo {
  country?: string;
  province?: string;
  city?: string;
  district?: string;
  street?: string;
  postalCode?: string;
  fullAddress?: string;
}

/**
 * Organization types enum
 */
export enum OrganizationType {
  ORGANIZATION = 1,
  PROJECT = 2,
  DEPARTMENT = 3,
  // Future types can be added here (e.g., 4, 5, etc.)
}

/**
 * Organization model - Hierarchical, multi-tenant structure
 * Supports organizations (type=1), projects (type=2), departments (type=3)
 * and future additional levels
 */
@Table({
  tableName: 'organizations',
  timestamps: true,
  indexes: [
    {
      name: 'idx_site_id',
      unique: true,
      fields: ['siteId'],
    },
    {
      name: 'idx_cic_site_id',
      unique: true,
      fields: ['cicSiteId'],
    },
    {
      name: 'idx_parent_id',
      fields: ['parentId'],
    },
    {
      name: 'idx_type',
      fields: ['type'],
    },
    {
      name: 'idx_enable_status',
      fields: ['enableStatus'],
    },
  ],
})
export class Organization extends Model {
  @Column({
    type: DataType.STRING(255),
    primaryKey: true,
    allowNull: false,
    comment: 'Internal system key for the site/organization',
  })
  siteId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    unique: true,
    comment:
      'Universal industry-standard key (CIC Site ID) - preferred for cross-platform compatibility',
  })
  cicSiteId: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: OrganizationType.ORGANIZATION,
    comment: '1=Organization, 2=Project, 3=Department, future types can be added',
  })
  @Index
  type: OrganizationType;

  @ForeignKey(() => Organization)
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Parent organization siteId - null for top-level organizations',
  })
  parentId: string;

  @BelongsTo(() => Organization, 'parentId')
  parent: Organization;

  @HasMany(() => Organization, 'parentId')
  children: Organization[];

  @Column({
    type: DataType.STRING(1000),
    allowNull: true,
    comment: 'Materialized path for efficient tree queries (e.g., "/org1/proj1/dept1/")',
  })
  path: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Depth level in the hierarchy (0 for root organizations)',
  })
  level: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Full name of the organization/site',
  })
  fullName: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Short name or display name',
  })
  name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'English name for multilingual support',
  })
  nameEn: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Address object with detailed location information',
  })
  address: AddressInfo;

  @Column({
    type: DataType.DECIMAL(10, 7),
    allowNull: true,
    comment: 'Longitude coordinate',
  })
  longitude: number;

  @Column({
    type: DataType.DECIMAL(10, 7),
    allowNull: true,
    comment: 'Latitude coordinate',
  })
  latitude: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    comment: 'Region code for geographic classification',
  })
  regionCode: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: 'Enable/disable status of the organization',
  })
  @Index
  enableStatus: boolean;

  // Project-specific fields (only populated when type=2)
  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    comment: 'Project status (only for type=2 projects)',
  })
  projectStatus: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    comment: 'Engineering number (only for type=2 projects)',
  })
  engineeringNo: string;

  // Additional metadata
  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Additional notes or description',
  })
  description: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Flexible metadata field for future extensibility',
  })
  metadata: Record<string, any>;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /**
   * Get all ancestor organizations (parent chain)
   */
  async getAncestors(): Promise<Organization[]> {
    if (!this.path) return [];
    const siteIds = this.path.split('/').filter((id) => id && id !== this.siteId);

    if (siteIds.length === 0) return [];

    return Organization.findAll({
      where: {
        siteId: siteIds,
      },
      order: [['level', 'ASC']],
    });
  }

  /**
   * Get all descendant organizations (children tree)
   */
  async getDescendants(): Promise<Organization[]> {
    return Organization.findAll({
      where: {
        path: {
          [Op.like]: `${this.path}%`,
        },
        siteId: {
          [Op.ne]: this.siteId,
        },
      },
      order: [
        ['level', 'ASC'],
        ['siteId', 'ASC'],
      ],
    });
  }

  /**
   * Check if this organization is an ancestor of another
   */
  isAncestorOf(other: Organization): boolean {
    return other.path?.startsWith(this.path) && other.siteId !== this.siteId;
  }

  /**
   * Check if this organization is a descendant of another
   */
  isDescendantOf(other: Organization): boolean {
    return this.path?.startsWith(other.path) && this.siteId !== other.siteId;
  }

  /**
   * Build the path string for this organization
   */
  buildPath(parentPath?: string): string {
    if (!parentPath) {
      return `/${this.siteId}/`;
    }
    return `${parentPath}${this.siteId}/`;
  }

  /**
   * Custom JSON serialization
   */
  toJSON() {
    const values = { ...this.get() };

    // Include computed subOrgs if children are loaded
    if (this.children && this.children.length > 0) {
      values.subOrgs = this.children.map((child) => child.toJSON());
    }

    return values;
  }
}
