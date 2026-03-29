import {
  Table,
  Column,
  Model,
  PrimaryKey,
  DataType,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { IncidentLog } from './incident-log.model';

@Table({
  tableName: 'incident_logs_involve',
})
export class IncidentLogInvolve extends Model {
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
    allowNull: false,
    type: DataType.UUID,
  })
  user_id: string;

  @CreatedAt
  @Column({
    allowNull: false,
    type: DataType.DATE,
  })
  created_at: Date;

  @UpdatedAt
  @Column({
    allowNull: false,
    type: DataType.DATE,
  })
  updated_at: Date;

  @BelongsTo(() => IncidentLog)
  incident_log: IncidentLog;
}
