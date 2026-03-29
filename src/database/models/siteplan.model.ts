import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'visualize_siteplans',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Siteplan extends Model<Siteplan> {
  @Column({
    type: DataType.STRING,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    field: 'company_code',
  })
  siteId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  type: string;

  @Column({
    type: DataType.STRING,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  value: string;

  @Column({
    type: DataType.STRING,
  })
  canvas: string;

  @Column({
    type: DataType.FLOAT,
  })
  longitude: number;

  @Column({
    type: DataType.FLOAT,
  })
  latitude: number;
}
