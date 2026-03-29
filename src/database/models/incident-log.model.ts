import {
  Table,
  Column,
  Model,
  PrimaryKey,
  UpdatedAt,
  CreatedAt,
  DataType,
  HasMany,
} from 'sequelize-typescript';
import { IncidentLogAttachment } from './incident-log-attachment.model';
import { IncidentLogInvolve } from './incident-log-involve.model';

export enum IncidentLogType {
  PermanentTotalDisability = 'permanent_total_disability',
  Injury = 'injury',
  NearMiss = 'near_miss',
  Illness = 'illness',
  UnsafeActsCondition = 'unsafe_acts_condition',
}

export enum IncidentLogSeverity {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

export enum IncidentLogStatus {
  Open = 'open',
  Closed = 'closed',
  InProgress = 'in_progress',
  Pending = 'pending',
  Resolved = 'resolved',
}

@Table({
  tableName: 'incident_logs',
})
export class IncidentLog extends Model {
  @PrimaryKey
  @Column({
    allowNull: false,
    defaultValue: DataType.UUIDV4,
    type: DataType.UUID,
  })
  id: string;

  @Column({
    type: DataType.ENUM(...Object.values(IncidentLogType)),
    allowNull: true,
  })
  type: IncidentLogType;

  @Column({
    allowNull: false,
    type: DataType.ENUM(...Object.values(IncidentLogSeverity)),
    defaultValue: IncidentLogSeverity.Medium,
  })
  severity: IncidentLogSeverity;

  @Column({
    allowNull: false,
    type: DataType.ENUM(...Object.values(IncidentLogStatus)),
    defaultValue: IncidentLogStatus.Open,
  })
  status: IncidentLogStatus;

  @Column({
    field: 'company_code',
    type: DataType.STRING,
    allowNull: true,
  })
  siteId: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  name: string;

  @Column({
    allowNull: true,
    type: DataType.TEXT,
  })
  description: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  longitude: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  latitude: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  location: string;

  @Column({
    allowNull: true,
    type: DataType.DATE,
  })
  incident_date: Date;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  created_by: string;

  @Column({
    allowNull: true,
    type: DataType.UUID,
  })
  related_task_id: string;

  @Column({
    allowNull: true,
    type: DataType.UUID,
  })
  related_event_id: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;

  @HasMany(() => IncidentLogInvolve, 'incident_log_id')
  involves: IncidentLogInvolve[];

  @HasMany(() => IncidentLogAttachment, 'incident_log_id')
  attachments: IncidentLogAttachment[];
}
