import { Organization } from './organization.model';
import { Permit } from './permit.model';
import { PermitTemplate } from './permit-template.model';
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
  company_code?: string;
}

export enum ProjectState {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  CLOSED = 'closed',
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
  @ForeignKey(() => Permit)
  @ForeignKey(() => PermitTemplate)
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

  // expose default field company_code when get company
  @ApiPropertyOptional({ type: String })
  @Column({
    type: DataType.VIRTUAL,
  })
  get company_code(): string {
    return this.siteId;
  }
  set company_code(value: string) {
    this.siteId = value;
  }


  @ApiPropertyOptional({ type: String })
  @Column
  industry?: string;

  @ApiPropertyOptional({ type: String })
  @Column
  logo_url?: string;

  @ApiPropertyOptional({ type: String })
  @Column
  title?: string;

  @ApiPropertyOptional({ type: String })
  @ForeignKey(() => Organization)
  @Column({
    type: DataType.STRING,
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
 
  @ApiPropertyOptional({ type: Array })
  @Column({
    type: DataType.TEXT,
  })
  get engines(): string[] {
    const data = this.getDataValue('engines');
    return data ? JSON.parse(data) : [];
  }
  set engines(value: string[]) {
    this.setDataValue('engines', JSON.stringify(value));
  }
 
  @ApiPropertyOptional({ type: Object })
  @Column({
    type: DataType.JSON,
  })
  engines_colors?: Record<string, string>;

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

  @Column({ type: DataType.TEXT })
  get info(): any {
    const v = this.getDataValue('info' as any);
    return v ? JSON.parse(v) : {};
  }
  set info(value: any) {
    this.setDataValue('info' as any, JSON.stringify(value));
  }

  @Column
  apikey?: string;

  @Column
  heatmap?: boolean;

  @Column
  sitemap_image?: string;

  @Column
  sub_logo_url?: string;

  @Column
  show_fleet_checking?: boolean;

  @Column
  alert_daily_checking?: boolean;

  @Column
  show_live_stream_checking?: boolean;

  @Column
  show_smart_lock_checking?: boolean;

  @Column
  show_permit_checking?: boolean;

  @Column
  show_chatbot_checking?: boolean;

  @Column
  show_visualization_home?: boolean;

  @Column
  show_attendance_record?: boolean;

  @Column
  show_smart_watch?: boolean;

  @Column
  show_gas_sensor?: boolean;

  @Column
  show_tower_crane_checking?: boolean;

  @Column
  show_dzass_lite_checking?: boolean;

  @Column
  enabled_land_overlay?: boolean;

  @Column
  enabled_overlay_with_label?: boolean;

  @Column
  show_incident_log?: boolean;

  @Column
  digital_tracking?: boolean;

  @Column
  unapproved_permits_checking?: boolean;

  @Column
  enabled_opensea_visualize?: boolean;

  @Column
  enabled_new_layout?: boolean;

  @Column
  show_camera?: boolean;

  @Column
  show_task_management?: boolean;

  @Column
  show_scaffold_sensor?: boolean;

  @Column
  show_tilt_sensor?: boolean;

  @Column
  show_vibration_sensor?: boolean;

  @Column
  show_water_level?: boolean;

  @Column({ type: DataType.INTEGER })
  max_upload_per_day?: number;

  @Column
  show_dwss?: boolean;

  @Column
  show_alert_trend?: boolean;

  @Column
  show_smart_helmet?: boolean;

  @Column
  show_safety_score?: boolean;

  @Column
  started_date?: Date;

  @Column
  procore_client_id?: string;

  @Column
  procore_client_secret?: string;

  @Column({ type: DataType.TEXT })
  get daily_report(): any {
    const v = this.getDataValue('daily_report' as any);
    return v ? JSON.parse(v) : [];
  }
  set daily_report(value: any) {
    this.setDataValue('daily_report' as any, JSON.stringify(value));
  }

  @Column({ type: DataType.TEXT })
  get daily_drone_report(): any {
    const v = this.getDataValue('daily_drone_report' as any);
    return v ? JSON.parse(v) : [];
  }
  set daily_drone_report(value: any) {
    this.setDataValue('daily_drone_report' as any, JSON.stringify(value));
  }

  @Column({ type: DataType.TEXT })
  get instant_alert(): any {
    const v = this.getDataValue('instant_alert' as any);
    return v ? JSON.parse(v) : [];
  }
  set instant_alert(value: any) {
    this.setDataValue('instant_alert' as any, JSON.stringify(value));
  }

  @Column({ type: DataType.TEXT })
  get enabled_cards(): any {
    const v = this.getDataValue('enabled_cards' as any);
    return v ? JSON.parse(v) : [];
  }
  set enabled_cards(value: any) {
    this.setDataValue('enabled_cards' as any, JSON.stringify(value));
  }

  @Column({ type: DataType.TEXT })
  get ecmp_map_enable_cards(): any {
    const v = this.getDataValue('ecmp_map_enable_cards' as any);
    return v ? JSON.parse(v) : [];
  }
  set ecmp_map_enable_cards(value: any) {
    this.setDataValue('ecmp_map_enable_cards' as any, JSON.stringify(value));
  }

  @Column({ type: DataType.JSON })
  permit_settings?: { id_prefix?: string };

  @Column
  enabled_auto_sync_video?: boolean;

  @Column({ defaultValue: ProjectState.NOT_STARTED })
  state?: ProjectState;

  @Column
  scope_of_work?: string;

  @Column
  address?: string;

}
