import {
  Table,
  Column,
  Model,
  PrimaryKey,
  CreatedAt,
  UpdatedAt,
  DataType,
} from 'sequelize-typescript';

@Table({ tableName: 'projects' })
export class Project extends Model<Project> {
  @PrimaryKey
  @Column
  id: string;

  @Column
  project_name: string;

  @Column
  quarter: string;

  @Column
  company_code: string;

  @Column(DataType.DECIMAL)
  capacity: number;

  @Column
  target: number;

  @Column
  period_from: Date;

  @Column
  period_to: Date;

  @Column
  actual_period_from: Date;

  @Column
  actual_period_to: Date;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
