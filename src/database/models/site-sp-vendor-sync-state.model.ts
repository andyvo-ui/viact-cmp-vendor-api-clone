import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  AutoIncrement,
} from 'sequelize-typescript';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsDateString } from 'class-validator';
import { getTableName } from '../database.utils';

export interface ISiteSpVendorSyncState {
  id: number;
  siteId: string;
  syncKey: string;
  lastSyncedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

@Table({
  tableName: getTableName('site_sp_vendor_sync_state'),
  indexes: [
    {
      name: 'idx_site_sync_unique',
      unique: true,
      fields: ['siteId', 'syncKey'],
    },
    {
      name: 'idx_site_sync_state_site_id',
      fields: ['siteId'],
    },
  ],
})
export class SiteSpVendorSyncState extends Model implements ISiteSpVendorSyncState {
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
    description: 'Site identifier (references site_sp_vendor_keys.siteId)',
  })
  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Site identifier',
    field: 'siteId',
  })
  @IsNotEmpty()
  @IsString()
  siteId: string;

  @ApiProperty({
    type: String,
    description: 'Sync type key, e.g. measurements, alerts, ai-monitoring.devices',
  })
  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    comment: 'Sync type key',
    field: 'syncKey',
  })
  @IsNotEmpty()
  @IsString()
  syncKey: string;

  @ApiProperty({
    type: Date,
    description: 'Last sync timestamp for this site and key',
  })
  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Last sync timestamp',
    field: 'lastSyncedAt',
  })
  @IsDateString()
  lastSyncedAt: Date;

  @ApiProperty({ type: Date })
  @CreatedAt
  @Column({ field: 'createdAt' })
  createdAt?: Date;

  @ApiProperty({ type: Date })
  @UpdatedAt
  @Column({ field: 'updatedAt' })
  updatedAt?: Date;
}
