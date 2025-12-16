import { Table } from 'sequelize-typescript';
import { AiMonitoringDeviceAlert } from './ai-monitoring-alert.model';

/**
 * Tower Crane Device Alert model
 *
 * This model reuses the underlying `ai_monitoring_device_alerts` table but
 * provides a logical separation for Tower Crane specific usage.
 */
@Table({
  tableName: 'tower_crane_alerts',
  timestamps: true,
})
export class TowerCraneDeviceAlert extends AiMonitoringDeviceAlert {}


