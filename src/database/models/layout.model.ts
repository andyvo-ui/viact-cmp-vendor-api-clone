import {
  Column,
  CreatedAt,
  DataType,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

@Table({ tableName: 'layouts' })
export class Layout extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ allowNull: false, type: DataType.TEXT })
  configs: string;

  @Column({ allowNull: false })
  name: string;

  @Column({ allowNull: false })
  username: string;

  @Column({ allowNull: false })
  company_code: string;

  @Column({ allowNull: false, type: DataType.TEXT })
  resources: string;

  @Column({ type: DataType.BOOLEAN })
  is_layout_report: boolean;

  @Column({ type: DataType.BOOLEAN })
  is_productivity_layout: boolean;

  @Column({ type: DataType.STRING, allowNull: true })
  report_name?: string;

  @Column({ type: DataType.JSON })
  background_pdf_file: { url: string; name: string; bytes: number } | null;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
