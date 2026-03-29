import { Column, CreatedAt, DataType, Model, PrimaryKey, Table, UpdatedAt } from 'sequelize-typescript';

@Table({ tableName: 'companies_monitors_engines' })
export class CompaniesMonitorsEngines extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ allowNull: false, type: DataType.STRING })
  company_code: string;

  @Column({ type: DataType.TEXT })
  get monitor_ids(): any[] {
    const v = this.getDataValue('monitor_ids');
    return v ? JSON.parse(v) : [];
  }
  set monitor_ids(value: any[]) {
    this.setDataValue('monitor_ids', JSON.stringify(value));
  }

  @Column({ type: DataType.TEXT })
  get engine_names(): any[] {
    const v = this.getDataValue('engine_names');
    return v ? JSON.parse(v) : [];
  }
  set engine_names(value: any[]) {
    this.setDataValue('engine_names', JSON.stringify(value));
  }

  @CreatedAt
  @Column
  created_at?: Date;

  @UpdatedAt
  @Column
  updated_at?: Date;
}
