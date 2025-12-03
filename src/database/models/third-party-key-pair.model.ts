import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  ForeignKey,
  BelongsTo,
  HasMany,
  BeforeCreate,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { User } from './user.model';
import { ThirdPartyGrantedPermission } from './third-party-granted-permission.model';
import { OAuthAccessToken } from './oauth-access-token.model';
import { OAuthRefreshToken } from './oauth-refresh-token.model';
import { OAuthAuthorizationCode } from './oauth-authorization-code.model';

@Table({
  tableName: 'third_party_key_pairs',
  timestamps: true,
})
export class ThirdPartyKeyPair extends Model {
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
  clientId: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  clientSecret: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive: boolean;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @BelongsTo(() => User)
  user: User;

  @HasMany(() => ThirdPartyGrantedPermission)
  grantedPermissions: ThirdPartyGrantedPermission[];

  @HasMany(() => OAuthAccessToken)
  accessTokens: OAuthAccessToken[];

  @HasMany(() => OAuthRefreshToken)
  refreshTokens: OAuthRefreshToken[];

  @HasMany(() => OAuthAuthorizationCode)
  authorizationCodes: OAuthAuthorizationCode[];

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BeforeCreate
  static generateCredentials(instance: ThirdPartyKeyPair) {
    if (!instance.clientId) {
      instance.clientId = `client_${uuidv4().replace(/-/g, '')}`;
    }
    if (!instance.clientSecret) {
      instance.clientSecret = `secret_${uuidv4().replace(/-/g, '')}${uuidv4().replace(/-/g, '')}`;
    }
  }

  toJSON() {
    const values = { ...this.get() };
    // Only hide secret in production or if explicitly requested
    return values;
  }
}


