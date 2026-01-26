import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { EquipmentType } from 'src/modules/digital-tracking/enums/equipment-type.enum';
import { InspectionStatus } from 'src/modules/digital-tracking/enums/inspection-status.enum';
import { VoltageType } from 'src/modules/digital-tracking/enums/voltage.enum';
import { CertificateStatus } from 'src/modules/digital-tracking/enums/certificate-status.enum';
import { getTableName } from '../database.utils';

/**
 * Metadata for Digital Tracking System device
 */
export interface DigitalTrackingDeviceMetadata {
  qrCode?: string;
  size?: string;
  operationManual?: string;
  locationDesc?: string;
  remark?: string;
}

/**
 * Digital Tracking System Device model - CIC 21.1SW-DTS-001 Push devices data
 */
@Table({
  tableName: getTableName('digital_tracking_devices'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_dts_site_device_sn',
      unique: true,
      fields: ['siteId', 'deviceSn'],
    },
    {
      name: 'idx_dts_cic_site_device_sn',
      unique: true,
      fields: ['cicSiteId', 'deviceSn'],
    },
    {
      name: 'idx_dts_cic_site_id',
      fields: ['cicSiteId'],
    },
  ],
})
export class DigitalTrackingDevice extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: 'Auto-incrementing ID',
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Site ID - either siteId or cicSiteId is required',
  })
  @Index
  siteId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    comment: 'CIC Site ID - either siteId or cicSiteId is required',
  })
  @Index
  cicSiteId: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Device Serial Number - unique identifier',
  })
  @Index
  deviceSn: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Machine ID',
  })
  machineId: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    comment: 'Machine Type (refer to Machine Type Table)',
  })
  machineType: string | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Equipment type (1- Electrical tools, 2- Ladders, 3- LA, 4- LG, 5- Other)',
  })
  type: EquipmentType;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Operators, separated by commas',
  })
  operators: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Device entry date',
  })
  entryDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Device departure date',
  })
  departureDate: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Device status: 1-enabled, 0-disabled',
  })
  status: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Inspection status: 0-Pending, 1-Passed, 2-Failed',
  })
  checkStatus: InspectionStatus;

  @Column({
    type: DataType.STRING(512),
    allowNull: false,
    comment: 'Tool image URL',
  })
  imageUrl: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Device model',
  })
  model: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Mechanical load limit / safe load',
  })
  safeLoad: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Brand',
  })
  brand: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Voltage: 1-110V, 2-220V, 3-380V, 4-rechargeable',
  })
  voltage: VoltageType;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Manufacturer',
  })
  manufacturer: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Manufacturer Date',
  })
  manufacturerDate: Date;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Certificate Number',
  })
  certificateNumber: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Certificate Start Date',
  })
  certificateStartDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Certificate End Date',
  })
  certificateEndDate: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment:
      'Certificate status: 0-normal, 1-Expired, 2-Expires in 7 days, 3-Expires in 30 days, 4-Expires in half a year, 5-Expires in 1 year',
  })
  certificateStatus: CertificateStatus;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    comment: 'Inspector ID',
  })
  inspectorId: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Inspector Name',
  })
  inspectorName: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Creator Name',
  })
  creator: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: 'Create Time (ISO 8601)',
  })
  createTime: Date;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata (qrCode, size, operationManual, locationDesc, remark)',
  })
  metadata: DigitalTrackingDeviceMetadata;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  toJSON() {
    const values = { ...this.get() };
    return values;
  }
}


