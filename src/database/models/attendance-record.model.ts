import { Table, Column, Model, PrimaryKey, DataType, CreatedAt, UpdatedAt } from 'sequelize-typescript';

@Table({ tableName: 'attendance_record' })
export class AttendanceRecord extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ defaultValue: '', type: DataType.STRING })
  company_code: string;

  @Column({ defaultValue: '', type: DataType.STRING })
  title: string;

  @Column({ defaultValue: '', type: DataType.STRING })
  category: string;

  @Column({ defaultValue: '', type: DataType.STRING })
  content: string;

  @Column({ defaultValue: '', type: DataType.STRING })
  updated_name: string;

  @Column({ defaultValue: '', type: DataType.STRING })
  updated_email: string;

  @Column({ defaultValue: '', type: DataType.STRING })
  participants: string;

  @Column({ allowNull: false, type: DataType.DATE })
  date: Date;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
