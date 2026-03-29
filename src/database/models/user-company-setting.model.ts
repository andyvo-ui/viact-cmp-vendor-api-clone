import { Table, Column, Model, DataType, PrimaryKey, CreatedAt, UpdatedAt } from 'sequelize-typescript';

@Table({ tableName: 'user_company_settings', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' })
export class UserCompanySetting extends Model {
  @PrimaryKey
  @Column({ type: DataType.INTEGER, autoIncrement: true })
  id: number;

  @Column({ type: DataType.STRING, allowNull: false })
  user_id: string;

  @Column({ type: DataType.STRING })
  company_code: string;

  @Column
  scope: string;

  @Column
  type: string;

  @Column(DataType.TEXT)
  data: string;
}
