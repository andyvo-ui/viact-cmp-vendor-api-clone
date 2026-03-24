import {
  Table,
  Column,
  Model,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { GroupingUnit } from './grouping-unit.model';
import { Company } from './company.model';

@Table({
  modelName: 'grouping_unit_companies',
  timestamps: false,
})
export class GroupingUnitCompany extends Model<GroupingUnitCompany> {
  @ForeignKey(() => GroupingUnit)
  @Column({
    primaryKey: true,
  })
  grouping_unit_id: string;

  @ForeignKey(() => Company)
  @Column({ primaryKey: true, field: 'company_code' })
  siteId: string;

  @BelongsTo(() => GroupingUnit, 'grouping_unit_id')
  grouping_unit: GroupingUnit;

  @BelongsTo(() => Company, {
    foreignKey: 'siteId',
    targetKey: 'siteId',
  })
  company: Company | null;
}
