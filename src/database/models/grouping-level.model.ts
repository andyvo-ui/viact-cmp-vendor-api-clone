import {
  Table,
  Column,
  Model,
  PrimaryKey,
  DataType,
  HasMany,
  Index,
} from 'sequelize-typescript';
import { GroupingUnit } from './grouping-unit.model';

@Table({
  modelName: 'grouping_levels',
  timestamps: false,
})
export class GroupingLevel extends Model<GroupingLevel> {
  @PrimaryKey
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
  })
  id: string;

  @Index({ unique: true, name: 'idx_grouping_levels_code' })
  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  code: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  sort_order: number;

  @HasMany(() => GroupingUnit, 'level_id')
  units: GroupingUnit[];
}
