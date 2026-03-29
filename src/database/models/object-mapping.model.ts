import { Table, Column, Model, DataType, PrimaryKey, CreatedAt, UpdatedAt } from 'sequelize-typescript';

@Table({
  tableName: 'objects_mapping',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class ObjectMapping extends Model<ObjectMapping> {
  @PrimaryKey
  @Column({ type: DataType.UUID, defaultValue: DataType.UUIDV4 })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  object_id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  object_type: string;

  @Column({ type: DataType.STRING, allowNull: true })
  parent_id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.FLOAT })
  longitude: number;

  @Column({ type: DataType.FLOAT })
  latitude: number;

  @CreatedAt
  created_at: Date;

  @UpdatedAt
  updated_at: Date;
}
