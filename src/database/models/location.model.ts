import { Table, Column, Model, PrimaryKey } from 'sequelize-typescript';

@Table({ tableName: 'locations', timestamps: false })
export class Location extends Model<Location> {
  @PrimaryKey
  @Column
  id: string;

  @Column
  name: string;

  @Column
  lat: string;

  @Column
  lon: string;
}
