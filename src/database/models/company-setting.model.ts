import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Company } from './company.model';

/**
 * Interface for a single company setting
 */
export interface ICompanySetting {
  key: string;
  value?: unknown;
}

@Table({
  tableName: 'company_settings',
  indexes: [
    {
      unique: true,
      fields: ['company_id', 'key'],
    },
  ],
})
export class CompanySetting extends Model implements ICompanySetting {
  @ApiProperty()
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
  })
  id: string;

  @ApiProperty()
  @ForeignKey(() => Company)
  @Column
  @IsNotEmpty()
  @IsString()
  company_id: string;

  @ApiProperty({
    description: 'Setting key',
    example: 'show_fleet_checking',
  })
  @Column
  @IsNotEmpty()
  @IsString()
  key: string;

  @ApiPropertyOptional({
    description: 'Setting value in JSON string format',
  })
  @Column({
    type: DataType.TEXT,
  })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional()
  @CreatedAt
  @Column
  created_at?: Date;

  @ApiPropertyOptional()
  @UpdatedAt
  @Column
  updated_at?: Date;
}
