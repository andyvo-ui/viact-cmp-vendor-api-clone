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
})
export class Organization extends Model {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: OrganizationType.ORGANIZATION,
  })
  @Index
  type: OrganizationType;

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
}
