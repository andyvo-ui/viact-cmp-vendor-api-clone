import { BelongsTo, Column, DataType, ForeignKey, Model, PrimaryKey, Table } from 'sequelize-typescript';
import { Monitor } from './monitor.model';
import { MonitorLayout } from './monitor-layout.model';

@Table({ tableName: 'monitors_layouts_positions', timestamps: true, underscored: true })
export class MonitorLayoutPosition extends Model {
  @PrimaryKey
  @Column({ type: DataType.STRING })
  id: string;

  @Column({ type: DataType.STRING })
  company_code: string;

  @ForeignKey(() => MonitorLayout)
  @Column({ type: DataType.STRING })
  layout_id: string;

  @Column({ type: DataType.STRING })
  monitor_id: string;

  @Column({ type: DataType.INTEGER })
  col: number;

  @BelongsTo(() => Monitor, { foreignKey: 'monitor_id', targetKey: 'id', constraints: false })
  monitor: Monitor;
}
