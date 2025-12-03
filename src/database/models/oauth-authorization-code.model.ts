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
  tableName: 'oauth_authorization_codes',
  timestamps: true,
  updatedAt: false,
})
export class OAuthAuthorizationCode extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
  })
  code: string;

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
    type: DataType.STRING(2048),
    allowNull: true,
  })
  redirectUri: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  scope: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  codeChallenge: string;

  @Column({
    type: DataType.STRING(10),
    allowNull: true,
  })
  codeChallengeMethod: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  expiresAt: Date;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isUsed: boolean;

  @BelongsTo(() => ThirdPartyKeyPair)
  client: ThirdPartyKeyPair;

  @BelongsTo(() => User)
  user: User;

  @CreatedAt
  createdAt: Date;
}

