import {
  Table,
  Column,
  Model,
  PrimaryKey,
  DataType,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';

@Table({ tableName: 'mobile_capture_record' })
export class MobileCaptureRecord extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ field: 'company_code', type: DataType.STRING, defaultValue: '' })
  siteId: string;

  @Column({ type: DataType.STRING, defaultValue: '' })
  created_by: string;

  @Column({ allowNull: true, type: DataType.STRING })
  photo_url: string;

  @Column({ allowNull: true, type: DataType.STRING })
  video_url: string;

  @Column({ allowNull: true, type: DataType.STRING })
  audio_url: string;

  @Column({ allowNull: true, type: DataType.DOUBLE })
  lat: number;

  @Column({ allowNull: true, type: DataType.DOUBLE })
  lng: number;

  @Column({ allowNull: true, type: DataType.DOUBLE })
  accuracy: number;

  @Column({ type: DataType.TEXT, defaultValue: '' })
  notes: string;

  @Column({ allowNull: true, type: DataType.STRING })
  task_id: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
