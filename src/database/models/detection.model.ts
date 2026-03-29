import {
  Table,
  Column,
  Model,
  PrimaryKey,
  ForeignKey,
  HasOne,
  DataType,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { Op } from 'sequelize';
import { Monitor } from './monitor.model';
import { Engine } from './engine.model';
import { Comment } from './comment.model';

@Table({
  modelName: 'detections',
  timestamps: true,
  scopes: {
    for_user: {
      where: {
        approved: 'yes',
        alert: true,
        engine: { [Op.ne]: 'unstable-stream' },
        monitor_id: { [Op.or]: [null, { [Op.ne]: null }] },
      },
      include: [
        {
          model: Engine,
          required: true,
          as: 'engineDetail',
          on: {
            '$engineDetail.id$': { [Op.col]: 'detections.engine' },
          },
          attributes: ['id', 'name', 'color', 'title', 'show_on_home'],
          where: {
            show_on_home: true,
          },
        },
      ],
    },
  },
})
export class Detection extends Model {
  @ForeignKey(() => Comment)
  @PrimaryKey
  @Column
  id: string;

  @Column
  timestamp: Date;

  @Column
  unread: boolean;

  @Column
  alert: boolean;

  @Column
  approved: string;

  @ForeignKey(() => Monitor)
  @Column
  monitor_id: string;

  @ForeignKey(() => Engine)
  @Column
  engine: string;

  @Column
  image_url: string;

  @Column
  video_url: string;

  @Column
  approved_by: string;

  @Column
  cover_closed: boolean;

  @Column
  seq_no: string;

  @Column
  status: string;

  @Column
  reason: string;

  @Column({ type: DataType.TEXT })
  get zone(): any {
    const v = this.getDataValue('zone');
    return v ? JSON.parse(v) : [];
  }

  set zone(value: any) {
    this.setDataValue('zone', JSON.stringify(value));
  }

  @Column({ type: DataType.TEXT })
  get attributes(): any {
    const v = this.getDataValue('attributes');
    return v ? JSON.parse(v) : {};
  }

  set attributes(value: any) {
    this.setDataValue('attributes', JSON.stringify(value));
  }

  @HasOne(() => Monitor, { constraints: false })
  public monitor: Monitor | null;

  @HasOne(() => Engine, { constraints: false })
  public engineDetail: Engine | null;

  @Column
  license_plate: string;

  @Column
  type: string;

  @Column
  others: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
