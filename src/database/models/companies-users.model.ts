import {
  Table,
  Column,
  Model,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  DataType,
} from 'sequelize-typescript';

export interface ICompaniesUsers {
  id: string;
  email: string;
  company_code: string;
  role?: string;
  enabled?: boolean;
  created_at?: Date;
  updated_at?: Date;
}
@Table({
  tableName: 'users_companies',
})
export class CompaniesUsers extends Model implements ICompaniesUsers {
  @PrimaryKey
  @Column({
    allowNull: false,
    defaultValue: DataType.UUIDV4,
    type: DataType.UUID,
  })
  id: string;

  @Column({
    allowNull: false,
  })
  email: string;

  @Column({
    allowNull: false,
  })
  company_code: string; // email + company_code = unique pare!

  get siteId(): string {
    return this.company_code;
  }

  @Column({
    allowNull: true,
    defaultValue: 'admin',
  })
  role?: string;

  @Column({
    defaultValue: true,
  })
  enabled: boolean;

  @CreatedAt
  @Column
  created_at?: Date;

  @UpdatedAt
  @Column
  updated_at?: Date;
}
