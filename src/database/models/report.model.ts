import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
} from 'sequelize-typescript';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export interface CardConfig {
  i: string;
  cardType: string;
  y: number;
  h: number;
  config: {
    dataFunctionKey?: string;
    filters?: Record<string, any>;
    selectedIds?: string[];
    backgroundImageUrl?: string;
    title?: string;
    subtitle?: string;
    content?: string;
    [key: string]: any;
  };
}

export enum DomainType {
  DRONE = 'drone',
  CONSTRUCTION = 'construction',
  SAFETY = 'safety',
  INSPECTION = 'inspection',
  GENERAL = 'general',
  MAP = 'map',
}

export interface IReport {
  id: string;
  name: string;
  /** Maps to DB column `company_code`; in CMP this equals `user.siteId` */
  siteId: string;
  domain: DomainType;
  template_id: string;
  cards: CardConfig[];
  global_state?: Record<string, any>;
  created_at?: Date;
  updated_at?: Date;
  created_by?: string;
  updated_by?: string;
}

@Table({
  tableName: 'builder_reports',
  indexes: [
    {
      fields: ['company_code', 'domain'],
      name: 'idx_reports_company_domain',
    },
    {
      fields: ['company_code'],
    },
    {
      fields: ['created_at'],
    },
  ],
})
export class Report extends Model implements IReport {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
  })
  @ApiProperty()
  id: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  @ApiProperty()
  name: string;

  /**
   * Tenant identifier. Stored as `company_code` in DB; exposed as `siteId`
   * to match CMP conventions (user.siteId = company_code in ECMP).
   */
  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    field: 'company_code',
  })
  @ApiProperty()
  siteId: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  @ApiProperty({ enum: DomainType })
  domain: DomainType;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  @ApiProperty()
  template_id: string;

  @Column({
    type: DataType.JSON,
    allowNull: false,
  })
  @ApiProperty()
  cards: CardConfig[];

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  @ApiPropertyOptional({ type: Object })
  global_state?: Record<string, any>;

  @CreatedAt
  @Column
  @ApiPropertyOptional()
  created_at?: Date;

  @UpdatedAt
  @Column
  @ApiPropertyOptional()
  updated_at?: Date;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  @ApiPropertyOptional()
  created_by?: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  @ApiPropertyOptional()
  updated_by?: string;
}
