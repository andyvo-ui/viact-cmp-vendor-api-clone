import { Column, DataType, HasMany, HasOne, Model, PrimaryKey, Table } from 'sequelize-typescript';
import { MonitorLayoutConfiguration } from './monitor-layout-configuration.model';
import { MonitorLayoutPosition } from './monitor-layout-position.model';

@Table({ tableName: 'monitors_layouts', timestamps: true, underscored: true })
export class MonitorLayout extends Model {
  @PrimaryKey
  @Column({ type: DataType.STRING })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.STRING })
  configuration_id: string;

  @Column({ type: DataType.STRING })
  name: string;

  @HasOne(() => MonitorLayoutConfiguration, { foreignKey: 'id', sourceKey: 'configuration_id', constraints: false })
  configuration: MonitorLayoutConfiguration;

  @HasMany(() => MonitorLayoutPosition, { foreignKey: 'layout_id', constraints: false })
  positions: MonitorLayoutPosition[];
}
