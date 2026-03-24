import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'monitors',
  timestamps: true, // Will add created_at and updated_at automatically if we map them or let sequelize handle
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Monitor extends Model<Monitor> {
  @Column({
    type: DataType.STRING,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    field: 'company_code', // Map to DB column company_code
  })
  siteId: string;

  @Column({
    type: DataType.STRING,
  })
  name: string;

  @Column({
    type: DataType.STRING,
  })
  type: string;

  @Column({
    type: DataType.STRING,
  })
  location: string;

  @Column({
    type: DataType.STRING,
  })
  connection_uri: string;

  @Column({
    type: DataType.STRING,
  })
  rtmp_uri: string;

  @Column({
    type: DataType.STRING,
  })
  snapshot: string;

  @Column({
    type: DataType.TEXT,
  })
  get engines(): any {
    return this.getDataValue('engines') ? JSON.parse(this.getDataValue('engines') || '[]') : [];
  }

  set engines(value: any) {
    this.setDataValue('engines', JSON.stringify(value || []));
  }

  @Column({
    type: DataType.TEXT,
  })
  get zone(): any {
    return this.getDataValue('zone') ? JSON.parse(this.getDataValue('zone') || '[]') : [];
  }

  set zone(value: any) {
    this.setDataValue('zone', JSON.stringify(value || []));
  }

  @Column({
    type: DataType.STRING,
  })
  status: string;

  @Column({
    type: DataType.STRING,
  })
  sn: string;

  @Column({
    type: DataType.TEXT, // Usually descriptions are TEXT, or STRING if short. We'll use DataType.STRING as fallback or original doesn't specify. Original didn't specify.
  })
  description: string;

  @Column({
    type: DataType.BOOLEAN,
  })
  is_thermal_camera: boolean;

  @Column({
    type: DataType.BOOLEAN,
  })
  is_video: boolean;

  @Column({
    type: DataType.BOOLEAN,
  })
  is_drone_video: boolean;
}
