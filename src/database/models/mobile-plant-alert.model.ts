import { Table } from 'sequelize-typescript';
import { AiMonitoringDeviceAlert } from './ai-monitoring-alert.model';

/**
 * Mobile Plant Device Alert model
 *
 * This model reuses the underlying `ai_monitoring_device_alerts` table but
 * provides a logical separation for Mobile Plant specific usage.
 */
@Table({
  tableName: 'mobile_plant_alerts',
  timestamps: true,
})
export class MobilePlantDeviceAlert extends AiMonitoringDeviceAlert {}


