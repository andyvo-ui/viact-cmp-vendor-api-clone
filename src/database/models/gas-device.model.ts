import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'gas_meter_devices',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class GasDevice extends Model<GasDevice> {
  @Column({
    type: DataType.STRING,
    primaryKey: true,
  })
  device_id: string;

  @Column({
    type: DataType.STRING,
    field: 'company_code', // Map ECMP company_code to siteId
  })
  siteId: string;

  @Column({
    type: DataType.STRING,
  })
  alias: string;

  @Column({
    type: DataType.STRING,
  })
  name: string;
}
