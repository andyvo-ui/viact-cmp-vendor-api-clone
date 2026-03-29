import {
  Table,
  Column,
  Model,
  PrimaryKey,
  UpdatedAt,
  CreatedAt,
  DataType,
} from 'sequelize-typescript';

@Table({
  tableName: 'dubai_cb_conversations',
})
export class ChatbotConversation extends Model {
  @PrimaryKey
  @Column({
    allowNull: false,
    defaultValue: DataType.UUIDV4,
    type: DataType.UUID,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  title: string;

  @Column({
    field: 'user_id',
    type: DataType.STRING,
    allowNull: true,
  })
  user_id: string;

  @Column({
    field: 'company_code',
    type: DataType.STRING,
    allowNull: true,
  })
  company_code: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  category: string;

  @Column({
    field: 'kb_id',
    type: DataType.STRING,
    allowNull: true,
  })
  kb_id: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
