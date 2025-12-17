import { Table } from 'sequelize-typescript';
import { AiMonitoringDevice } from './ai-monitoring-device.model';

/**
 * Mobile Plant Device model
 *
 * This model reuses the underlying `ai_monitoring_devices` table but provides
 * a logical separation for Mobile Plant specific usage.
 */
@Table({
  tableName: 'mobile_plant_devices',
  timestamps: true,
})
export class MobilePlantDevice extends AiMonitoringDevice {}


