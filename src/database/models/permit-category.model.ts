import { Table, Column, Model, PrimaryKey, ForeignKey } from 'sequelize-typescript';
import { Permit } from './permit.model';
import { PermitTemplate } from './permit-template.model';

@Table({
  tableName: 'permit_categories',
  timestamps: false,
})
export class PermitCategory extends Model<PermitCategory> {
  @ForeignKey(() => PermitTemplate)
  @ForeignKey(() => Permit)
  @PrimaryKey
  @Column
  id: string;

  @Column
  name: string;

  @Column
  order: number;
}
