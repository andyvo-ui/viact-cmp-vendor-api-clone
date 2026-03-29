import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, ForeignKey } from 'sequelize-typescript';
import { Detection } from './detection.model';

@Table({
  tableName: 'monitors',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Monitor extends Model<Monitor> {
  @ForeignKey(() => Detection)
  @Column({ type: DataType.STRING, primaryKey: true })
  id: string;

  @Column({ type: DataType.STRING })
  company_code: string;

  @Column({ type: DataType.STRING })
  name: string;

  @Column({ type: DataType.STRING })
  seq_no_format: string;

  @Column({ type: DataType.STRING })
  type: string;

  @Column({ type: DataType.STRING })
  location: string;

  @Column({ type: DataType.STRING })
  connection_uri: string;

  @Column({ type: DataType.STRING })
  sub_connection_uri: string;

  @Column({ type: DataType.STRING })
  rtmp_uri: string;

  @Column({ type: DataType.STRING })
  snapshot: string;

  @Column({ type: DataType.DATE })
  snapshot_created_at: Date;

  @Column({ type: DataType.FLOAT })
  battery_threshold: number;

  @Column({ type: DataType.TEXT })
  get engines(): any {
    return this.getDataValue('engines') ? JSON.parse(this.getDataValue('engines') || '[]') : [];
  }
  set engines(value: any) {
    this.setDataValue('engines', JSON.stringify(value || []));
  }

  @Column({ type: DataType.TEXT })
  get engines_require_approval(): any {
    const v = this.getDataValue('engines_require_approval');
    return v ? JSON.parse(v) : [];
  }
  set engines_require_approval(value: any) {
    this.setDataValue('engines_require_approval', JSON.stringify(value || []));
  }

  @Column({ type: DataType.TEXT })
  get graph(): any {
    try {
      const v = this.getDataValue('graph');
      return v ? JSON.parse(v) : {};
    } catch { return {}; }
  }
  set graph(value: any) {
    this.setDataValue('graph', JSON.stringify(value));
  }

  @Column({ type: DataType.TEXT })
  get zone(): any {
    return this.getDataValue('zone') ? JSON.parse(this.getDataValue('zone') || '[]') : [];
  }
  set zone(value: any) {
    this.setDataValue('zone', JSON.stringify(value || []));
  }

  @Column({ type: DataType.TEXT })
  get rule(): any {
    const v = this.getDataValue('rule');
    return v ? JSON.parse(v) : [];
  }
  set rule(value: any) {
    this.setDataValue('rule', JSON.stringify(value || []));
  }

  @Column({ type: DataType.STRING })
  color: string;

  @Column({ type: DataType.STRING })
  status: string;

  @Column({ type: DataType.STRING })
  sn: string;

  @Column({ type: DataType.TEXT })
  description: string;

  @Column({ type: DataType.STRING })
  camera_identification: string;

  @Column({ type: DataType.STRING })
  platform_device_id: string;

  @Column({ type: DataType.BOOLEAN })
  is_thermal_camera: boolean;

  @Column({ type: DataType.BOOLEAN })
  is_video: boolean;

  @Column({ type: DataType.BOOLEAN })
  is_drone_video: boolean;

  @Column({ type: DataType.STRING })
  battery_monitoring_device_sn: string;

  @Column({ type: DataType.FLOAT })
  battery_percentage: number;

  @CreatedAt
  created_at: Date;

  @UpdatedAt
  updated_at: Date;
}
