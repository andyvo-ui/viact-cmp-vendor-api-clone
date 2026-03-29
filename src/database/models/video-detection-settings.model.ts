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

@Table({ tableName: 'video_detection_settings', timestamps: true })
export class VideoDetectionSettings extends Model {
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
