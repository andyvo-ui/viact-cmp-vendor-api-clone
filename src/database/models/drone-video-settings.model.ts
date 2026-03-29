import {
  Table,
  Column,
  Model,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  DataType,
} from 'sequelize-typescript';

export interface EngineConfig {
  id: string;
  approval_required: boolean;
}

@Table({ tableName: 'drone_video_settings', timestamps: true })
export class DroneVideoSettings extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ allowNull: false, unique: true })
  company_code: string;

  @Column({ type: DataType.JSON, allowNull: true })
  engines: EngineConfig[];

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
