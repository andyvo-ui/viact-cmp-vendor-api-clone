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
  tableName: 'chatbot_knowledge_bases',
})
export class ChatbotKnowledgeBase extends Model {
  @PrimaryKey
  @Column({
    allowNull: false,
    defaultValue: DataType.UUIDV4,
    type: DataType.UUID,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string;

  @Column({
    field: 'company_code',
    type: DataType.STRING,
    allowNull: false,
  })
  company_code: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: 'active',
  })
  status: string;

  @Column({
    field: 'created_by',
    type: DataType.STRING,
    allowNull: true,
  })
  created_by: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
