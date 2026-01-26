import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, Index } from 'sequelize-typescript';
import { getTableName } from '../database.utils';

/**
 * VR Safety Training Session model
 * 22.1SW-VR-001 Push training data
 */
@Table({
  tableName: getTableName('vr_safety_training_sessions'),
  timestamps: true,
  indexes: [
    {
      name: 'idx_vr_training_cic_site_id',
      fields: ['cicSiteId', 'trainingId'],
      unique: true,
    },
    {
      name: 'idx_vr_training_site_id',
      fields: ['siteId', 'trainingId'],
      unique: true,
    },
  ],
})
export class VrSafetyTrainingSession extends Model {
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
    comment: 'Site ID',
  })
  @Index
  siteId?: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    comment: 'CIC Site ID',
  })
  @Index
  cicSiteId: number;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
    comment: 'Training ID (process ID)',
  })
  trainingId: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Training type (1- Quality and Technical Briefing, 2- Safety Training Briefing)',
  })
  trainingType: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Training name (process name)',
  })
  trainingName: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    comment: 'Processor name (trainer name)',
  })
  processorName: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    comment: 'Process objects (names of the objects, multiple separated by commas)',
  })
  processObjs: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Optional metadata for vr-training session',
  })
  metadata?: Record<string, any>;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
