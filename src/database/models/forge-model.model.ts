import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'forge_models', timestamps: true, underscored: true })
export class ForgeModel extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.STRING })
  name: string;

  @Column({ type: DataType.STRING })
  device_id: string;

  @Column({ type: DataType.TEXT })
  file_url: string;

  @Column({ type: DataType.STRING, defaultValue: 'pending' })
  status: string;

  @Column({ type: DataType.STRING })
  urn: string;

  @Column({ type: DataType.TEXT })
  metadata: string;
}
