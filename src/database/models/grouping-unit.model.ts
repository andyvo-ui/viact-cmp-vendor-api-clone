import {
  Table,
  Column,
  Model,
  PrimaryKey,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
  BelongsToMany,
} from 'sequelize-typescript';
import { GroupingLevel } from './grouping-level.model';
import { GroupingUnitCompany } from './grouping-unit-company.model';
import { Company } from './company.model';

@Table({
  modelName: 'grouping_units',
  timestamps: false,
})
export class GroupingUnit extends Model<GroupingUnit> {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
  })
  id: string;

  @ForeignKey(() => GroupingLevel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  level_id: string;

  @BelongsTo(() => GroupingLevel, 'level_id')
  level: GroupingLevel;

  @ForeignKey(() => GroupingUnit)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  parent_id: string;

  @BelongsTo(() => GroupingUnit, 'parent_id')
  parent: GroupingUnit;

  @HasMany(() => GroupingUnit, 'parent_id')
  children: GroupingUnit[];

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  code: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  metadata?: Record<string, unknown> | unknown[];

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  is_active: boolean;

  @BelongsToMany(() => Company, {
    through: () => GroupingUnitCompany,
    foreignKey: 'grouping_unit_id',
    otherKey: 'company_code',
    targetKey: 'siteId',
  })
  companies: Company[];

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  is_visible_on_maps: boolean;
}
