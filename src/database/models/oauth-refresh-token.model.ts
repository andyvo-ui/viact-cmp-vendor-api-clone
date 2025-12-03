import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { ThirdPartyKeyPair } from './third-party-key-pair.model';
import { User } from './user.model';

@Table({
  tableName: 'oauth_refresh_tokens',
  timestamps: true,
  updatedAt: false,
})
export class OAuthRefreshToken extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    // unique: true,
  })
  token: string;

  @ForeignKey(() => ThirdPartyKeyPair)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  clientId: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  expiresAt: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  scope: string;

  @BelongsTo(() => ThirdPartyKeyPair)
  client: ThirdPartyKeyPair;

  @BelongsTo(() => User)
  user: User;

  @CreatedAt
  createdAt: Date;
}


