import { Table } from 'sequelize-typescript';
import { AiMonitoringDevice } from './ai-monitoring-device.model';
import { getTableName } from '../database.utils';

/**
 * Tower Crane Device model
 *
 * This model reuses the underlying `ai_monitoring_devices` table but provides
 * a logical separation for Tower Crane specific usage.
 */
@Table({
  tableName: getTableName('tower_crane_devices'),
  timestamps: true,
})
export class TowerCraneDevice extends AiMonitoringDevice {}


