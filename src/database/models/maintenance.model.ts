import {
  Table,
  Column,
  Model,
  PrimaryKey,
  CreatedAt,
  UpdatedAt,
  DataType,
} from 'sequelize-typescript';

@Table({
  tableName: 'maintenances',
})
export class Maintenance extends Model {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    allowNull: false,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  page_url: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
    allowNull: false,
  })
  active: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  start_time: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  end_time: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  created_by: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  updated_by: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
