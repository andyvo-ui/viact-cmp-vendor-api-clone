import { Table, Column, Model, DataType, ForeignKey } from 'sequelize-typescript';
import { Detection } from './detection.model';

@Table({
  tableName: 'engines',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Engine extends Model<Engine> {
  @ForeignKey(() => Detection)
  @Column({
    type: DataType.STRING,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  title: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  related_engine: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  color: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  seq_no_format: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  show_on_home: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  sms: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  email: boolean;
}
