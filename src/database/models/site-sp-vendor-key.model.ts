import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  AutoIncrement,
} from 'sequelize-typescript';
import { ApiProperty, ApiPropertyOptional, ApiHideProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsDateString } from 'class-validator';
import { Company } from './company.model';
import { getTableName } from '../database.utils';

export interface ISiteSpVendorKey {
  id: number;
  siteId: string;
  clientId: string;
  clientSecret: string;
  oauth2Url: string;
  baseUrl: string;
  lastSyncedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  company?: Company;
}

@Table({
  tableName: getTableName('site_sp_vendor_keys'),
  indexes: [
    {
      name: 'idx_vendor_keys_site_id',
      fields: ['siteId'],
    },
  ],
})
export class SiteSpVendorKey extends Model implements ISiteSpVendorKey {
  @ApiProperty({ type: Number })
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Auto-incrementing ID',
  })
  id: number;

  @ApiProperty({
    type: String,
    description: 'Foreign key to companies.id (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ForeignKey(() => Company)
  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Foreign key to companies.id (UUID)',
    field: 'siteId',
  })
  @IsNotEmpty()
  @IsString()
  siteId: string;

  @ApiProperty({
    type: String,
    description: 'OAuth2 client ID',
    example: 'client-id-12345',
  })
  @Column({
    type: DataType.STRING(500),
    allowNull: false,
    comment: 'OAuth2 client ID',
    field: 'clientId',
  })
  @IsNotEmpty()
  @IsString()
  clientId: string;

  @ApiProperty({
    type: String,
    description: 'OAuth2 client secret',
    example: 'client-secret-67890',
  })
  @Column({
    type: DataType.STRING(500),
    allowNull: false,
    comment: 'OAuth2 client secret',
    field: 'clientSecret',
  })
  @IsNotEmpty()
  @IsString()
  clientSecret: string;

  @ApiProperty({
    type: String,
    description: 'OAuth2 authorization URL',
    example: 'https://vendor.example.com/oauth2/authorize',
  })
  @Column({
    type: DataType.STRING(1000),
    allowNull: false,
    comment: 'OAuth2 authorization URL',
    field: 'oauth2Url',
  })
  @IsNotEmpty()
  @IsString()
  oauth2Url: string;

  @ApiProperty({
    type: String,
    description: 'Base URL for vendor API endpoints',
    example: 'https://api.vendor.example.com',
  })
  @Column({
    type: DataType.STRING(1000),
    allowNull: false,
    comment: 'Base URL for vendor API endpoints',
    field: 'baseUrl',
  })
  @IsNotEmpty()
  @IsString()
  baseUrl: string;

  @ApiPropertyOptional({
    type: Date,
    description: 'Latest time that CMP service pulled data from SP vendor',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: 'Latest time that CMP service pulled data from SP vendor',
    field: 'lastSyncedAt',
  })
  @IsOptional()
  @IsDateString()
  lastSyncedAt?: Date;

  @ApiHideProperty()
  @BelongsTo(() => Company, { constraints: false })
  company?: Company;

  @ApiPropertyOptional({ type: Date })
  @CreatedAt
  @Column({
    field: 'createdAt',
  })
  createdAt?: Date;

  @ApiPropertyOptional({ type: Date })
  @UpdatedAt
  @Column({
    field: 'updatedAt',
  })
  updatedAt?: Date;
}

