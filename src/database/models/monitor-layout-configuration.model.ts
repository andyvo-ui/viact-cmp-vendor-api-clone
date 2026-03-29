import { Column, DataType, Model, PrimaryKey, Table } from 'sequelize-typescript';

@Table({ tableName: 'monitors_layouts_configurations', timestamps: false })
export class MonitorLayoutConfiguration extends Model {
  @PrimaryKey
  @Column({ type: DataType.STRING })
  id: string;

  @Column({ type: DataType.STRING })
  name: string;

  @Column({ type: DataType.INTEGER })
  total_columns: number;

  @Column({
    type: DataType.TEXT,
    get() {
      const v = this.getDataValue('cols');
      return v ? JSON.parse(v) : [];
    },
    set(v: any) {
      this.setDataValue('cols', JSON.stringify(v));
    },
  })
  cols: any[];

  @Column({ type: DataType.INTEGER })
  order: number;
}
