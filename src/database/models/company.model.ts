import { Organization } from './organization.model';
import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { ApiProperty, ApiPropertyOptional, ApiHideProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';
// import { ICompanySetting } from './company-setting.model';

export interface ICompany {
  id: string;
  name: string;
  autodesk_urn?: string;
  /**
   * External service site identifier used for integration mapping.
   * This is independent from the organizations.siteId primary key.
   */
  siteId?: string;
  industry?: string;
  logo_url?: string;
  title?: string;
  org_id?: number;
  org?: Organization;
  cicSiteId?: number;
  expires_on?: Date;
  engines?: string[];
  created_at?: Date;
  updated_at?: Date;
  locale?: unknown;
  location?: unknown;
  settings?: any[];
  sub_logo_url?: string;
  daily_report?: string;
}

@Table({
  tableName: 'companies',
  indexes: [
    {
      name: 'idx_cic_site_id',
      unique: true,
      fields: ['cicSiteId'],
    },
  ],
})
export class Company extends Model implements ICompany {
  @ApiProperty({ type: String })
  @PrimaryKey
  @Column
  id: string;

  @ApiProperty({ type: String })
  @Column
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({ type: String })
  @Column
  autodesk_urn: string;

  @ApiPropertyOptional({
    type: String,
    description: 'External service site identifier used for integration mapping',
    example: 'EXT-SITE-001',
  })
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    unique: true,
    comment: 'External service site identifier used for integration mapping',
    field: 'company_code',
  })
  @IsOptional()
  @IsString()
  siteId?: string;


  @ApiPropertyOptional({ type: String })
  @Column
  industry?: string;

  @ApiPropertyOptional({ type: String })
  @Column
  logo_url?: string;

  @ApiPropertyOptional({ type: String })
  @Column
  title?: string;

  @ApiPropertyOptional({ type: Number })
  @ForeignKey(() => Organization)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  @IsOptional()
  @IsNumber()
  org_id?: number;

  @ApiHideProperty()
  @BelongsTo(() => Organization, { constraints: false })
  org?: Organization;

  @ApiPropertyOptional({
    type: Number,
    description:
      'Universal industry-standard key (CIC Site ID) - preferred for cross-platform compatibility',
    example: 1000000001,
  })
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    unique: true,
    comment:
      'Universal industry-standard key (CIC Site ID) - preferred for cross-platform compatibility',
  })
  @IsOptional()
  @IsNumber()
  cicSiteId?: number;

  @ApiPropertyOptional({ type: Date })
  @Column
  expires_on?: Date;

  @ApiPropertyOptional({ type: Date })
  @CreatedAt
  @Column
  created_at?: Date;

  @ApiPropertyOptional({ type: Date })
  @UpdatedAt
  @Column
  updated_at?: Date;

  @ApiPropertyOptional({ type: Object })
  @Column({
    type: DataType.TEXT,
  })
  get locale(): unknown {
    const value = this.getDataValue('locale');
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  set locale(value: unknown) {
    this.setDataValue('locale', value ? JSON.stringify(value) : null);
  }

  @ApiPropertyOptional({ type: Object })
  @Column({
    type: DataType.TEXT,
  })
  get location(): unknown {
    const value = this.getDataValue('location');
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  set location(value: unknown) {
    this.setDataValue('location', value ? JSON.stringify(value) : null);
  }

  // @ApiPropertyOptional({
  //   type: [CompanySetting],
  // })
  // @HasMany(() => CompanySetting, {
  //   constraints: false,
  //   foreignKey: 'company_id',
  //   as: 'companySettings',
  // })
  // @Column({
  //   type: DataType.VIRTUAL,
  // })
  // get settings(): ICompanySetting[] {
  //   const settings = this.getDataValue('companySettings');
  //   if (!settings) return [];

  //   return settings.map((setting) => {
  //     try {
  //       return {
  //         key: setting.key,
  //         value: setting.value ? JSON.parse(setting.value) : null,
  //       };
  //     } catch (e) {
  //       return {
  //         key: setting.key,
  //         value: setting.value,
  //       };
  //     }
  //   });
  // }
  // set settings(value: ICompanySetting[]) {
  //   const settings = value.map((setting) => ({
  //     key: setting.key,
  //     value: setting.value ? JSON.stringify(setting.value) : null,
  //   }));
  //   this.setDataValue('companySettings', settings);
  // }
}
