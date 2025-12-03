import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { ThirdPartyKeyPair } from './third-party-key-pair.model';

@Table({
  tableName: 'third_party_granted_permissions',
  timestamps: true,
})
export class ThirdPartyGrantedPermission extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => ThirdPartyKeyPair)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  thirdPartyKeyPairId: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  permission: string;

  @BelongsTo(() => ThirdPartyKeyPair)
  thirdPartyKeyPair: ThirdPartyKeyPair;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}


