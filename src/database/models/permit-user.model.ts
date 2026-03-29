import {
  Table,
  Column,
  Model,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  ForeignKey,
  HasOne,
  DataType,
} from 'sequelize-typescript';
import { Permit } from './permit.model';
import { PermitUserTypes } from './permit-types';

export { PermitUserTypes };

@Table({
  tableName: 'permit_users',
  timestamps: true,
})
export class PermitUser extends Model<PermitUser> {
  @PrimaryKey
  @Column
  id: string;

  @Column
  user_id: string;

  @Column
  user_email: string;

  @Column
  user_name: string;

  @ForeignKey(() => Permit)
  @Column
  permit_id: number;

  @HasOne(() => Permit)
  permit: Permit | null;

  @Column({
    type: DataType.ENUM(...Object.values(PermitUserTypes)),
  })
  type: PermitUserTypes;

  @Column({ type: DataType.JSON })
  assigned_sections: string[];

  @Column({ type: DataType.BOOLEAN })
  is_accepted: boolean | null;

  @Column({ type: DataType.DATE })
  set_accepted_at: Date;

  @Column({ type: DataType.STRING })
  reason: string;

  @Column
  order: number;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
