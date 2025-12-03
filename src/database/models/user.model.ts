import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  HasMany,
  BeforeCreate,
  BeforeUpdate,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import * as bcrypt from 'bcrypt';
import { ThirdPartyKeyPair } from './third-party-key-pair.model';
import { Organization } from './organization.model';

@Table({
  tableName: 'users',
  timestamps: true,
})
export class User extends Model {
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
  email: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  password: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  firstName: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  lastName: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isVerified: boolean;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  verificationToken: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  verificationTokenExpiry: Date;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive: boolean;

  @ForeignKey(() => Organization)
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'User\'s primary organization siteId',
  })
  organizationId: string;

  @BelongsTo(() => Organization, 'organizationId')
  organization: Organization;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => ThirdPartyKeyPair)
  thirdPartyKeyPairs: ThirdPartyKeyPair[];

  @BeforeCreate
  static async hashPasswordOnCreate(instance: User) {
    // Only hash if password exists and is not already hashed
    let originalPassword = instance.password;
    if (instance.password && !instance.password.startsWith('$2')) {
      const salt = await bcrypt.genSalt(10);
      instance.password = await bcrypt.hash(instance.password, salt);
    }
  }

  @BeforeUpdate
  static async hashPasswordOnUpdate(instance: User) {
    // Only hash if password was changed and is not already hashed
    if (instance.changed('password') && !instance.password.startsWith('$2')) {
      const salt = await bcrypt.genSalt(10);
      instance.password = await bcrypt.hash(instance.password, salt);
    }
  }

  async comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }

  toJSON() {
    const values = { ...this.get() };
    delete values.password;
    delete values.verificationToken;
    return values;
  }
}


