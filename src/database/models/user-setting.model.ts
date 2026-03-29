import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'user_settings', timestamps: true, underscored: true })
export class UserSetting extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  user_id: string;

  @Column({ type: DataType.STRING })
  scope: string;

  @Column({ type: DataType.STRING })
  type: string;

  @Column({ type: DataType.TEXT('long') })
  data: string;
}
