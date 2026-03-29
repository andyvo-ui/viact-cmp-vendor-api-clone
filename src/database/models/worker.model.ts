import {
  Table,
  Column,
  Model,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  DataType,
} from 'sequelize-typescript';

@Table({
  tableName: 'workers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Worker extends Model {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
  })
  id: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  phone: string | null;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    field: 'company_code',
  })
  company_code: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('uploads');
      return raw ? JSON.parse(raw) : [];
    },
    set(value: unknown) {
      this.setDataValue('uploads', JSON.stringify(value ?? []));
    },
  })
  uploads: string[];

  @CreatedAt
  @Column({ field: 'created_at' })
  created_at: Date;

  @UpdatedAt
  @Column({ field: 'updated_at' })
  updated_at: Date;
}
