import {
  Table,
  Column,
  Model,
  PrimaryKey,
  UpdatedAt,
  CreatedAt,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { IncidentLog } from './incident-log.model';

@Table({
  tableName: 'incident_log_attachments',
})
export class IncidentLogAttachment extends Model {
  @PrimaryKey
  @Column({
    allowNull: false,
    defaultValue: DataType.UUIDV4,
    type: DataType.UUID,
  })
  id: string;

  @ForeignKey(() => IncidentLog)
  @Column({
    allowNull: false,
    type: DataType.UUID,
  })
  incident_log_id: string;

  @Column({
    field: 'company_code',
    type: DataType.STRING,
    allowNull: true,
  })
  siteId: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  file_name: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  file_url: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  ext: string;

  @Column({
    allowNull: true,
    type: DataType.INTEGER,
  })
  size: number;

  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  timestamps: number;

  @Column({
    allowNull: true,
    type: DataType.BOOLEAN,
  })
  uploaded: boolean;

  @Column({
    allowNull: true,
    type: DataType.BOOLEAN,
  })
  loading: boolean;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  created_by: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;

  @BelongsTo(() => IncidentLog)
  incident_log: IncidentLog;
}
