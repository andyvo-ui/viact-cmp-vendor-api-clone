import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { Company } from './company.model';

export enum EAnnotationType {
  note = 'note',
  measurement = 'measurement',
  distance = 'distance',
  area = 'area',
  drone = 'drone',
}

@Table({ tableName: 'boundary_annotations' })
export class BoundaryAnnotation extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string;

  @Column({ type: DataType.DATE, allowNull: true })
  datetime: Date;

  @Column({ type: DataType.ENUM(...Object.values(EAnnotationType)), allowNull: false })
  type: string;

  @Column({ type: DataType.STRING, allowNull: true })
  created_by: string;

  @Column({ type: DataType.JSON, allowNull: true })
  metadata: any;

  @ForeignKey(() => Company)
  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @BelongsTo(() => Company, { foreignKey: 'company_code', targetKey: 'siteId', constraints: false })
  company: Company;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  latitude: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  longitude: number;

  @Column({ type: DataType.JSON, allowNull: true })
  coordinates: any;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
