import {
  Table,
  Column,
  Model,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  ForeignKey,
  DataType,
  BelongsTo,
} from 'sequelize-typescript';
import { Permit } from './permit.model';

@Table({
  tableName: 'permit_ai_summaries',
  timestamps: true,
})
export class PermitAiSummary extends Model<PermitAiSummary> {
  @PrimaryKey
  @Column({ type: DataType.INTEGER, autoIncrement: true })
  id: number;

  @ForeignKey(() => Permit)
  @Column
  permit_id: number;

  @BelongsTo(() => Permit)
  permit: Permit;

  @Column(DataType.TEXT)
  ai_audit_summary: string | null;

  @Column(DataType.BOOLEAN)
  ai_has_issue: boolean | null;

  @Column(DataType.TEXT)
  ai_audit_log_message: string | null;

  @Column(DataType.DATE)
  ai_summary_created_at: Date | null;

  @Column(DataType.STRING)
  ai_audit_status: string | null;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
