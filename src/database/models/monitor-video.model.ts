import {
  PrimaryKey,
  Column,
  Table,
  Model,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
  DataType,
} from 'sequelize-typescript';
import { Monitor } from './monitor.model';

@Table({ tableName: 'monitor_videos' })
export class MonitorVideo extends Model {
  @PrimaryKey
  @ForeignKey(() => Monitor)
  @Column
  monitor_id: string;

  @BelongsTo(() => Monitor)
  monitor: Monitor;

  @Column
  video_url: string;

  @Column
  optimized_video_url: string;

  @Column
  srt_url: string;

  @Column
  video_duration: number;

  @Column
  video_size: number;

  @Column
  file_created_at: Date;

  @Column
  status: string;

  @Column
  estimated_completion_at: Date;

  @Column
  progress_percentage: number;

  @Column({ type: DataType.JSON, allowNull: true })
  webodm_tasks_progress: any;

  @Column
  error_message: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
