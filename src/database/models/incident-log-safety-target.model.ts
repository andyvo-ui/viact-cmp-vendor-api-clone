import {
  Table,
  Column,
  Model,
  PrimaryKey,
  UpdatedAt,
  CreatedAt,
  DataType,
} from 'sequelize-typescript';
import { IncidentLogType } from './incident-log.model';

@Table({
  tableName: 'incident_logs_safety_target',
})
export class IncidentLogSafetyTarget extends Model {
  @PrimaryKey
  @Column({
    allowNull: false,
    defaultValue: DataType.UUIDV4,
    type: DataType.UUID,
  })
  id: string;

  @Column({
    type: DataType.ENUM(...Object.values(IncidentLogType)),
    allowNull: false,
  })
  type: IncidentLogType;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
  })
  target_number: number;

  @Column({
    field: 'company_code',
    type: DataType.STRING,
    allowNull: true,
  })
  siteId: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
