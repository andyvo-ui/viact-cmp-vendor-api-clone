import {
  Table,
  Column,
  Model,
  DataType,
  Index,
  PrimaryKey,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { DroneVideo } from './drone-video.model';
import { Monitor } from './monitor.model';

@Table({ tableName: 'drone_flight_paths', timestamps: true, underscored: true })
export class DroneFlightPath extends Model {
  @PrimaryKey
  @ForeignKey(() => DroneVideo)
  @ForeignKey(() => Monitor)
  @Column
  monitor_id: string;

  @BelongsTo(() => DroneVideo)
  monitor_video: DroneVideo;

  @BelongsTo(() => Monitor)
  monitor: Monitor;

  @Column
  total_points: number;

  @Column
  start_time: Date;

  @Column
  end_time: Date;

  @Column
  duration_ms: number;

  @Index
  @Column({ type: DataType.DECIMAL(10, 8) })
  min_latitude: number;

  @Index
  @Column({ type: DataType.DECIMAL(10, 8) })
  max_latitude: number;

  @Index
  @Column({ type: DataType.DECIMAL(11, 8) })
  min_longitude: number;

  @Index
  @Column({ type: DataType.DECIMAL(11, 8) })
  max_longitude: number;

  @Column({ type: DataType.GEOMETRY('LINESTRING'), allowNull: true })
  simplified_path: any;

  @Index
  @Column
  path_hash: string;

  @Column({
    type: DataType.ENUM('pending', 'processing', 'completed', 'failed'),
    defaultValue: 'pending',
  })
  processing_status: string;

  @Column({ type: DataType.TEXT })
  error_message: string;

  @Index
  @Column({ type: DataType.STRING(36), allowNull: true })
  similarity_group_id: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
