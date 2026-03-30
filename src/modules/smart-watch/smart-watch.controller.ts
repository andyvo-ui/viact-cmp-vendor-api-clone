import {
  Controller,
  Get,
  Query,
  Param,
  UseGuards,
  Request,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Op } from 'sequelize';
import { SmartWatchService } from './smart-watch.service';
import { SmartMonitoringDevice } from '../../database/models/smart-monitoring-device.model';
import { DeviceLatestMeasurement } from '../../database/models/device-latest-measurement.model';
import { SmartMonitoringDeviceAlert } from '../../database/models/smart-monitoring-device-alert.model';
import { SmartMonitoringDeviceMeasurement } from '../../database/models/smart-monitoring-device-measurement.model';
import { SmartMonitoringDeviceGroupDevice } from '../../database/models/smart-monitoring-device-group-device.model';
import { InjectModel } from '@nestjs/sequelize';
import {
  addDeviceSnPrefix,
  stripDeviceSnPrefix,
  getSmartWatchFilterPattern,
} from './utils/device-sn.utils';
import { AuthGuard } from '@nestjs/passport';
import { RawResponse } from '../../common/decorators/raw-response.decorator';

@RawResponse()
@ApiTags('Smart Watch')
@Controller('api')
export class SmartWatchController {
  constructor(
    private readonly smartWatchService: SmartWatchService,
    @InjectModel(SmartMonitoringDevice)
    private smartMonitoringDeviceModel: typeof SmartMonitoringDevice,
    @InjectModel(SmartMonitoringDeviceAlert)
    private smartMonitoringDeviceAlertModel: typeof SmartMonitoringDeviceAlert,
    @InjectModel(SmartMonitoringDeviceMeasurement)
    private smartMonitoringDeviceMeasurementModel: typeof SmartMonitoringDeviceMeasurement,
    @InjectModel(SmartMonitoringDeviceGroupDevice)
    private smartMonitoringDeviceGroupDeviceModel: typeof SmartMonitoringDeviceGroupDevice,
  ) {}

  /**
   * API 1: GET /api/smart-watch - List all smart watches
   * ECMP UI: Tab "Smart Watch"
   */
  @Get('smart-watch')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get smart watch devices list' })
  @ApiQuery({ name: 'group_ids', required: false })
  @ApiQuery({ name: 'text_search', required: false })
  @ApiQuery({ name: 'location_id', required: false })
  async getSmartWatches(
    @Request() req,
    @Query('group_ids') group_ids?: string,
    @Query('text_search') text_search?: string,
    @Query('location_id') location_id?: string,
  ) {
    const company_code = req.user.company_code;

    // Build query
    const whereClause: any = {
      siteId: company_code,
      deviceSn: {
        [Op.like]: getSmartWatchFilterPattern(), // Filter: SM.%
      },
    };

    if (location_id && location_id !== 'all') {
      whereClause.location_id = location_id;
    }

    if (text_search) {
      whereClause[Op.or] = [
        // Search in deviceSn (với prefix)
        { deviceSn: { [Op.like]: `SM.%${text_search}%` } },
        // Search in deviceName
        { deviceName: { [Op.like]: `%${text_search}%` } },
      ];
    }

    // Filter by groups
    let deviceSnsInGroups: string[] = [];
    if (group_ids) {
      const groupIdArray = group_ids.split(',').map(id => id.trim());

      const groupDevices = await this.smartMonitoringDeviceGroupDeviceModel.findAll({
        where: {
          groupId: { [Op.in]: groupIdArray },
        },
        attributes: ['deviceSn'],
      });

      deviceSnsInGroups = groupDevices.map(gd => gd.deviceSn);

      if (deviceSnsInGroups.length > 0) {
        whereClause.deviceSn = {
          [Op.and]: [
            { [Op.like]: getSmartWatchFilterPattern() }, // SM.%
            { [Op.in]: deviceSnsInGroups },
          ],
        };
      } else {
        // No devices in these groups, return empty
        return [];
      }
    }

    // Get devices với latest measurements
    const devices = await this.smartMonitoringDeviceModel.findAll({
      where: whereClause,
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          required: false,
        },
      ],
    });

    // Transform to ISmartWatch[]
    const result = await Promise.all(
      devices.map(d => this.smartWatchService.transformToISmartWatch(d)),
    );

    return result;
  }

  /**
   * API 2: GET /api/smart-watch/:id - Get smart watch by ID
   * ECMP UI: Detail modal
   */
  @Get('smart-watch/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get smart watch device by ID' })
  async getSmartWatchById(@Request() req, @Param('id') id: string) {
    const company_code = req.user.company_code;

    // Add prefix để query DB
    const fullDeviceSn = addDeviceSnPrefix(id, 'SM');

    const device = await this.smartMonitoringDeviceModel.findOne({
      where: {
        deviceSn: fullDeviceSn,
        siteId: company_code,
      },
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          required: false,
        },
      ],
    });

    if (!device) {
      throw new NotFoundException('Smart watch not found');
    }

    return this.smartWatchService.transformToISmartWatch(device);
  }

  /**
   * API 3: GET /api/smart-watch/charts/alert-events - Alert events list
   * ECMP UI: Tab "Events"
   */
  @Get('smart-watch/charts/alert-events')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get smart watch alert events' })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  @ApiQuery({ name: 'event_types', required: false })
  @ApiQuery({ name: 'text_search', required: false })
  async getAlertEvents(
    @Request() req,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('event_types') event_types?: string,
    @Query('text_search') text_search?: string,
  ) {
    const company_code = req.user.company_code;

    // Build where clause
    const whereClause: any = {
      siteId: company_code,
      timestamp: {
        [Op.between]: [new Date(from), new Date(to)],
      },
      deviceSn: {
        [Op.like]: getSmartWatchFilterPattern(), // Filter: SM.%
      },
    };

    if (event_types) {
      whereClause.alertType = {
        [Op.in]: event_types.split(','),
      };
    }

    // Query alerts
    const alerts = await this.smartMonitoringDeviceAlertModel.findAll({
      where: whereClause,
      order: [['timestamp', 'DESC']],
      limit: 1000, // Add pagination in production
    });

    // Get device names (batch query to avoid N+1)
    const deviceSns = [...new Set(alerts.map(a => a.deviceSn))];
    const devices = await this.smartMonitoringDeviceModel.findAll({
      where: { deviceSn: { [Op.in]: deviceSns } },
      attributes: ['deviceSn', 'deviceName'],
    });

    const deviceNameMap = new Map(
      devices.map(d => [d.deviceSn, d.deviceName]),
    );

    // Transform to ISmartWatchEvent[]
    let result = alerts.map(alert => {
      const metadata = this.parseJSON(alert.metadata, {});
      return {
        id: alert.id.toString(),
        sn: stripDeviceSnPrefix(alert.deviceSn), // Strip prefix
        name: deviceNameMap.get(alert.deviceSn) || '',
        event: alert.alertType,
        timestamp: alert.timestamp.toISOString(),
        latitude: metadata.latitude || 0,
        longitude: metadata.longitude || 0,
        heart_rate: metadata.heart_rate,
        temperature: metadata.temperature,
        battery: metadata.battery,
        blood_oxygen: metadata.blood_oxygen,
      };
    });

    // Filter by text_search
    if (text_search) {
      const searchLower = text_search.toLowerCase();
      result = result.filter(
        a =>
          a.sn.toLowerCase().includes(searchLower) ||
          a.name.toLowerCase().includes(searchLower),
      );
    }

    return result;
  }

  /**
   * API 4: GET /api/smart-watch/charts/alert-event-stats - Alert statistics
   * ECMP UI: Tab "Events" - Bar chart
   */
  @Get('smart-watch/charts/alert-event-stats')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get smart watch alert event statistics' })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  @ApiQuery({ name: 'timezone', required: false })
  async getAlertEventStats(
    @Request() req,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('timezone') timezone: string = 'UTC',
  ) {
    const company_code = req.user.company_code;
    const fromDate = new Date(from);
    const toDate = new Date(to);

    // Determine bucket size (hourly vs daily)
    const diffHours =
      (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60);
    const is24h = diffHours <= 24;

    // Raw SQL for efficient aggregation
    const query = is24h
      ? `
        SELECT
          DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00') as timestamp,
          alertType as event_type,
          COUNT(*) as count
        FROM cic_cmp_smart_monitoring_device_alerts
        WHERE siteId = :siteId
          AND timestamp BETWEEN :from AND :to
          AND deviceSn LIKE 'SM.%'
        GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00'), alertType
        ORDER BY timestamp
      `
      : `
        SELECT
          DATE_FORMAT(timestamp, '%Y-%m-%d') as timestamp,
          alertType as event_type,
          COUNT(*) as count
        FROM cic_cmp_smart_monitoring_device_alerts
        WHERE siteId = :siteId
          AND timestamp BETWEEN :from AND :to
          AND deviceSn LIKE 'SM.%'
        GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d'), alertType
        ORDER BY timestamp
      `;

    const results = await this.smartMonitoringDeviceAlertModel.sequelize.query(
      query,
      {
        replacements: {
          siteId: company_code,
          from: fromDate,
          to: toDate,
        },
        type: 'SELECT',
      },
    );

    return results;
  }

  /**
   * API 5: GET /api/smart-watch/charts/device-monitoring - Time-series charts
   * ECMP UI: Detail modal - Health tab
   */
  @Get('smart-watch/charts/device-monitoring')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get device monitoring time-series data' })
  @ApiQuery({ name: 'id', required: true })
  @ApiQuery({ name: 'from', required: true })
  @ApiQuery({ name: 'to', required: true })
  @ApiQuery({ name: 'minutes', required: false })
  async getDeviceMonitoring(
    @Query('id') id: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('minutes') minutes: number = 1,
  ) {
    // Add prefix để query
    const fullDeviceSn = addDeviceSnPrefix(id, 'SM');

    // Query measurements
    const measurements = await this.smartMonitoringDeviceMeasurementModel.findAll(
      {
        where: {
          deviceSn: fullDeviceSn,
          observedAt: {
            [Op.between]: [new Date(from), new Date(to)],
          },
          measurementType: {
            [Op.in]: [
              'heartRate',
              'temperature',
              'bloodOxygen',
              'systolic',
              'diastolic',
              'stepCount',
              'battery',
              'location',
            ],
          },
        },
        order: [['observedAt', 'ASC']],
      },
    );

    // Transform to charts format
    return this.smartWatchService.transformToMonitoringCharts(measurements);
  }

  /**
   * Parse JSON safely
   */
  private parseJSON(jsonString: any, defaultValue: any): any {
    if (!jsonString) return defaultValue;
    if (typeof jsonString === 'object') return jsonString;

    try {
      return JSON.parse(jsonString);
    } catch {
      return defaultValue;
    }
  }
}
