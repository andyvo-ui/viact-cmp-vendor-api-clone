import {
  Column,
  CreatedAt,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

@Table({ tableName: 'permit_signatures', timestamps: true })
export class PermitSignature extends Model {
  @PrimaryKey
  @Column
  id: string;

  @Column
  user_id: string;

  @Column
  name: string;

  @Column
  job_title: string;

  @Column
  company_code: string;

  @Column
  image_url: string;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;
}
