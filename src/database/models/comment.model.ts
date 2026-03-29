import {
  Table,
  Column,
  Model,
  PrimaryKey,
  CreatedAt,
  UpdatedAt,
  DataType,
} from 'sequelize-typescript';

@Table({ tableName: 'comments' })
export class Comment extends Model<Comment> {
  @PrimaryKey
  @Column
  id: string;

  @Column
  comment: string;

  @Column
  detection_id: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  get picture(): any {
    const val = this.getDataValue('picture' as any);
    return val ? JSON.parse(val) : [];
  }
  set picture(value: any) {
    this.setDataValue('picture' as any, JSON.stringify(value));
  }

  @Column
  created_by: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
