import { Table, Column, Model, DataType, PrimaryKey, CreatedAt, UpdatedAt } from 'sequelize-typescript';

@Table({
  tableName: 'floors',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Floor extends Model<Floor> {
  @PrimaryKey
  @Column({ type: DataType.UUID, defaultValue: DataType.UUIDV4 })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  default_floor: boolean;

  @Column({ defaultValue: 0 })
  order_index: number;

  @CreatedAt
  created_at: Date;

  @UpdatedAt
  updated_at: Date;
}
