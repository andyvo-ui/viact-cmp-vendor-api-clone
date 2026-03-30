import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { SmartMonitoringDevice } from '../../database/models/smart-monitoring-device.model';
import { DeviceLatestMeasurement } from '../../database/models/device-latest-measurement.model';
import { SmartMonitoringDeviceAlert } from '../../database/models/smart-monitoring-device-alert.model';
import { SmartMonitoringDeviceMeasurement } from '../../database/models/smart-monitoring-device-measurement.model';
import { SmartMonitoringDeviceGroupDevice } from '../../database/models/smart-monitoring-device-group-device.model';
import { ISmartWatch, ISmartWatchMonitoringCharts } from './interfaces/smart-watch.interface';
import { stripDeviceSnPrefix } from './utils/device-sn.utils';
import { GroupsService } from './groups/groups.service';

@Injectable()
export class SmartWatchService {
  constructor(
    @InjectModel(SmartMonitoringDevice)
    private smartMonitoringDeviceModel: typeof SmartMonitoringDevice,
    @InjectModel(SmartMonitoringDeviceAlert)
    private smartMonitoringDeviceAlertModel: typeof SmartMonitoringDeviceAlert,
    @InjectModel(SmartMonitoringDeviceMeasurement)
    private smartMonitoringDeviceMeasurementModel: typeof SmartMonitoringDeviceMeasurement,
    @InjectModel(SmartMonitoringDeviceGroupDevice)
    private smartMonitoringDeviceGroupDeviceModel: typeof SmartMonitoringDeviceGroupDevice,
    @Inject(forwardRef(() => GroupsService))
    private groupsService: GroupsService,
  ) {}

  /**
   * Transform SmartMonitoringDevice to ISmartWatch format
   * Strips prefix from deviceSn and computes status from measurements/alerts
   */
  async transformToISmartWatch(
    device: SmartMonitoringDevice,
  ): Promise<ISmartWatch> {
    // 1. Get measurements
    const measurements = device.latestMeasurements || [];

    // Helper: find measurement by type
    const findValue = (type: string, defaultValue: any = null) => {
      const m = measurements.find(m => m.measurementType === type);
      return m?.value || defaultValue;
    };

    // 2. Get recent alerts (last 10 minutes)
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentAlerts = await this.smartMonitoringDeviceAlertModel.findAll({
      where: {
        deviceSn: device.deviceSn,
        timestamp: { [Op.gte]: tenMinutesAgo },
      },
      order: [['timestamp', 'DESC']],
      limit: 50,
    });

    // 3. Parse location
    let location = { latitude: 0, longitude: 0 };
    try {
      const locationValue = findValue('location');
      if (locationValue) {
        location = JSON.parse(locationValue);
      }
    } catch (e) {
      // Invalid JSON, use default
    }

    // 4. Compute status
    const status = this.computeStatus(device, measurements, recentAlerts);

    // 5. Get device groups
    let groups = [];
    try {
      groups = await this.groupsService.getDeviceGroups(cleanSn, device.siteId);
    } catch (e) {
      // If groups service fails, continue with empty array
      groups = [];
    }

    // 6. Strip prefix for response
    const cleanSn = stripDeviceSnPrefix(device.deviceSn);

    // 7. Transform
    return {
      // Basic
      id: cleanSn,
      sn: cleanSn,
      company_code: device.siteId,
      name: device.deviceName,
      description: device.description || '',
      type: device.type || 'smart_watch',
      color: device.color || 'blue',
      mode: device.mode || '',

      // Timestamps
      timestamp: device.pushTime.toISOString(),
      created_at: device.createdAt.toISOString(),
      updated_at: device.updatedAt.toISOString(),

      // Health metrics
      heart_rate: parseFloat(findValue('heartRate', '0')),
      temperature: parseFloat(findValue('temperature', '0')),
      blood_oxygen: parseFloat(findValue('bloodOxygen', '0')),
      blood_pressure_systolic: parseFloat(findValue('systolic', '0')),
      blood_pressure_diastolic: parseFloat(findValue('diastolic', '0')),
      step_count: parseInt(findValue('stepCount', '0')),
      calorie: parseFloat(findValue('calorie', '0')),
      distance_travel: parseFloat(findValue('distanceTravel', '0')),
      fatigue: parseFloat(findValue('fatigue', '0')),
      on_body: parseInt(findValue('onBody', '0')),

      // Location
      longitude: location.longitude || 0,
      latitude: location.latitude || 0,
      location_id: device.location_id,
      location_timeout: device.location_timeout,
      location_timeout_unit: device.location_timeout_unit,

      // Device status
      battery: parseFloat(findValue('battery', '0')),
      rssi: findValue('signalStrength', ''),
      isConnected: findValue('onlineStatus') === 'true',

      // Event/Status
      event: recentAlerts[0]?.alertType || '',
      status,
      action: recentAlerts[0]?.metadata || null,

      // Boolean alerts
      standstill: findValue('standstill') === 'true',
      sos: recentAlerts.some(a => a.alertType === 'sos'),
      fall: recentAlerts.some(a => a.alertType === 'fall'),
      health_abnormal: recentAlerts.some(
        a => a.alertType === 'health_abnormal',
      ),
      watch_off: recentAlerts.some(a => a.alertType === 'watch_off'),
      helmet_off: recentAlerts.some(a => a.alertType === 'helmet_off'),
      clock_in: findValue('clock_in') === 'true',
      area_in: recentAlerts.some(a => a.alertType === 'area_in'),
      geo_fence: recentAlerts.some(a => a.alertType === 'geo_fence'),

      // Timeouts
      health_event_timeout: device.health_event_timeout || 10,

      // Groups
      groups,
    };
  }

  /**
   * Compute device status based on recent activity
   */
  private computeStatus(
    device: SmartMonitoringDevice,
    measurements: DeviceLatestMeasurement[],
    recentAlerts: SmartMonitoringDeviceAlert[],
  ): 'ACTIVE' | 'IDLE' | 'INACTIVE' {
    // ACTIVE: có alert trong 10 phút
    if (recentAlerts.length > 0) {
      return 'ACTIVE';
    }

    // IDLE: có measurement trong 30 phút nhưng không có alert
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const hasRecentMeasurement = measurements.some(
      m => new Date(m.observedAt) > thirtyMinutesAgo,
    );
    if (hasRecentMeasurement) {
      return 'IDLE';
    }

    // INACTIVE: không có measurement gần đây
    return 'INACTIVE';
  }

  /**
   * Parse JSON safely
   */
  private parseJSON(jsonString: string, defaultValue: any): any {
    try {
      return JSON.parse(jsonString);
    } catch {
      return defaultValue;
    }
  }

  /**
   * Transform measurements to monitoring charts format
   */
  transformToMonitoringCharts(
    measurements: SmartMonitoringDeviceMeasurement[],
  ): ISmartWatchMonitoringCharts {
    const charts: ISmartWatchMonitoringCharts = {
      heart_rate: [],
      temperature: [],
      blood_oxygen: [],
      blood_pressure_systolic: [],
      blood_pressure_diastolic: [],
      step_count: [],
      battery: [],
      location: [],
    };

    measurements.forEach(m => {
      const timestamp = m.observedAt.toISOString();

      switch (m.measurementType) {
        case 'heartRate':
          charts.heart_rate.push({
            timestamp,
            value: parseFloat(m.value),
          });
          break;
        case 'temperature':
          charts.temperature.push({
            timestamp,
            value: parseFloat(m.value),
          });
          break;
        case 'bloodOxygen':
          charts.blood_oxygen.push({
            timestamp,
            value: parseFloat(m.value),
          });
          break;
        case 'systolic':
          charts.blood_pressure_systolic.push({
            timestamp,
            value: parseFloat(m.value),
          });
          break;
        case 'diastolic':
          charts.blood_pressure_diastolic.push({
            timestamp,
            value: parseFloat(m.value),
          });
          break;
        case 'stepCount':
          charts.step_count.push({
            timestamp,
            value: parseInt(m.value),
          });
          break;
        case 'battery':
          charts.battery.push({
            timestamp,
            value: parseFloat(m.value),
          });
          break;
        case 'location':
          const loc = this.parseJSON(m.value, { latitude: 0, longitude: 0 });
          charts.location.push({
            timestamp,
            latitude: loc.latitude,
            longitude: loc.longitude,
          });
          break;
      }
    });

    return charts;
  }
}
