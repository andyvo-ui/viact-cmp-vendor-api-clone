import {
  Column,
  CreatedAt,
  DataType,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

export enum EBoundaryType {
  restricted = 'restricted',
  safety = 'safety',
  planning = 'planning',
}

@Table({ tableName: 'boundaries' })
export class Boundary extends Model {
  @PrimaryKey
  @Column({ allowNull: false, defaultValue: DataType.UUIDV4, type: DataType.UUID })
  id: string;

  @Column({ type: DataType.STRING })
  company_code: string;

  @Column({ type: DataType.UUID, allowNull: true })
  grouping_unit_id: string;

  @Column({ type: DataType.STRING })
  engine: string;

  @Column({ type: DataType.ENUM(...Object.values(EBoundaryType)), defaultValue: EBoundaryType.restricted })
  type: string;

  @Column({ type: DataType.STRING })
  name: string;

  @Column({ type: DataType.JSON, allowNull: true })
  metadata: any;

  @Column({ type: DataType.GEOMETRY({ type: 'POLYGON' }), allowNull: true })
  location: any;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
