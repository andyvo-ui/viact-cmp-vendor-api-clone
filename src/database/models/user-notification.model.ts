import {
  Column,
  DataType,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

export enum NotificationType {
  ALERT = 'alert',
  INFO = 'info',
  WARNING = 'warning',
}

@Table({
  tableName: 'user_notifications',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class UserNotification extends Model {
  @PrimaryKey
  @Column({ type: DataType.STRING })
  id: string;

  @Column({ type: DataType.STRING, allowNull: true })
  title?: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  body?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  type?: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  unread?: boolean;

  @Column({ type: DataType.DATE, allowNull: true })
  readed_at?: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  get extra_data(): any {
    const val = this.getDataValue('extra_data' as any);
    return val ? JSON.parse(val) : null;
  }
  set extra_data(value: any) {
    this.setDataValue('extra_data' as any, value ? JSON.stringify(value) : null);
  }

  @Column({ type: DataType.STRING, allowNull: true })
  href?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  user_id?: string;

  @Column({ type: DataType.STRING, allowNull: true })
  company_code?: string;

  @Column({ type: DataType.FLOAT, allowNull: true })
  longitude?: number;

  @Column({ type: DataType.FLOAT, allowNull: true })
  latitude?: number;

  @Column({ field: 'created_at', type: DataType.DATE })
  created_at?: Date;

  @Column({ field: 'updated_at', type: DataType.DATE })
  updated_at?: Date;
}
