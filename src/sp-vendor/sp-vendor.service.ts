import { Logger, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { GetSpVendorDevicesDto } from './dto/get-sp-vendor-devices.param.dto';
import { SpVendorDevicesResponseDto, SpVendorIotDeviceDto } from './dto/sp-vendor-device.dto';
import { GetSpVendorAlertsDto } from './dto/get-sp-vendor-alerts.param.dto';
import { SpVendorAlertsResponseDto, SpVendorAlertDto } from './dto/sp-vendor-alert.dto';
import { GetSpVendorMeasurementsDto } from './dto/get-sp-vendor-measurements.param.dto';
import { SpVendorMeasurementsResponseDto, SpVendorMeasurementDto, SpVendorMeasurementFieldDto } from './dto/sp-vendor-measurement.dto';
import { SpVendorConfig, SpVendorTokenResponse } from './interfaces/sp-vendor-config.interface';

/**
 * Service for calling SP Vendor API to retrieve devices data
 * Supports multiple vendors by accepting vendor configuration in constructor
 */
export class SpVendorService {
  private readonly logger = new Logger(SpVendorService.name);
  private readonly config: SpVendorConfig;
  private readonly httpService: HttpService = new HttpService();

  constructor(config: SpVendorConfig) {
    this.config = config;
  }

  /**
   * Get OAuth2 access token from SP Vendor
   * @returns OAuth2 token response with access token
   */
  async authorize(): Promise<SpVendorTokenResponse> {
    try {
      const body = {
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
      };

      const { data } = await firstValueFrom(
        this.httpService.post<SpVendorTokenResponse>(this.config.oauth2Url, body, {
          headers: {
            'Content-Type': 'application/json',
          },
        }),
      );

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        this.logger.error(
          `Failed to get access token from OAuth2 API: ${error.message}`,
          error.stack,
        );
        throw new UnauthorizedException(`Failed to authenticate with SP Vendor: ${error.message}`);
      }

      this.logger.error(`Unexpected error in getAccessToken: ${error.message}`, error.stack);
      throw new UnauthorizedException('Failed to authenticate with SP Vendor');
    }
  }

  /**
   * Get devices from SP Vendor API
   * @param params Query parameters for the API request
   * @returns Response containing devices list with pagination info
   */
  async getDevices(params: GetSpVendorDevicesDto): Promise<SpVendorDevicesResponseDto> {
    try {
      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
      const url = `${this.config.baseUrl}/api/v1/devices`;
      this.logger.log(`Calling SP Vendor API: ${url} with params: ${JSON.stringify(params)}`);

      const { data } = await firstValueFrom(
        this.httpService.get<SpVendorDevicesResponseDto>(url, {
          params: {
            ...params,
            siteId: this.config.siteId,
          },
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${access_token}`,
          },
        }),
      );
      // const data = await this.mockGetDevices();

      if (data.code !== 10000) {
        this.logger.warn(`SP Vendor API returned error code: ${data.code}, message: ${data.msg}`);
        throw new BadRequestException(`SP Vendor API error: ${data.msg}`);
      }

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        this.logger.error(`SP Vendor API request failed: ${error.message}`, error.stack);
        throw new BadRequestException(
          `Failed to fetch devices from SP Vendor API: ${error.message}`,
        );
      }

      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.error(`Unexpected error in getDevices: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch devices from SP Vendor API');
    }
  }

  /**
   * Get alerts from SP Vendor API
   * @param params Query parameters for the API request
   * @returns Response containing alerts list
   */
  async getAlerts(params: GetSpVendorAlertsDto): Promise<SpVendorAlertsResponseDto> {
    try {
      // const { access_token } = await this.authorize();
      // if (!access_token) {
      //   throw new UnauthorizedException('Access token not found in OAuth2 response');
      // }
      const url = `${this.config.baseUrl}/api/v1/alerts`;
      this.logger.log(`Calling SP Vendor API: ${url} with params: ${JSON.stringify(params)}`);

      // const { data } = await firstValueFrom(
      //   this.httpService.get<SpVendorAlertsResponseDto>(url, {
      //     params: {
      //       ...params,
      //       siteId: this.config.siteId,
      //     },
      //     headers: {
      //       'Content-Type': 'application/json',
      //       Authorization: `Bearer ${access_token}`,
      //     },
      //   }),
      // );
      const data = await this.mockGetAlerts();

      if (data.code !== 10000) {
        this.logger.warn(`SP Vendor API returned error code: ${data.code}, message: ${data.msg}`);
        throw new BadRequestException(`SP Vendor API error: ${data.msg}`);
      }

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        this.logger.error(`SP Vendor API request failed: ${error.message}`, error.stack);
        throw new BadRequestException(
          `Failed to fetch alerts from SP Vendor API: ${error.message}`,
        );
      }

      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.error(`Unexpected error in getAlerts: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch alerts from SP Vendor API');
    }
  }

  mockGetDevices(): Promise<SpVendorDevicesResponseDto> {
    return Promise.resolve({
      code: 10000,
      msg: 'success',
      data: {
        totalCount: 2,
        pageNum: 1,
        pageSize: 10,
        list: [
          new SpVendorIotDeviceDto({
            category4S: 'ai-monitoring',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'Monitor 001',
            },
            additionalProperties: {
              remark: 'this is a camera',
            },
          }),
          new SpVendorIotDeviceDto({
            category4S: 'ai-monitoring',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078238',
              deviceName: 'Monitor 002',
            },
            additionalProperties: {
              remark: 'this is a camera',
            },
          }),
        ],
      },
    });
  }

  /**
   * Get measurements from SP Vendor API
   * @param params Query parameters for the API request
   * @returns Response containing measurements list
   */
  async getMeasurements(params: GetSpVendorMeasurementsDto): Promise<SpVendorMeasurementsResponseDto> {
    try {
      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
      const url = `${this.config.baseUrl}/api/v1/measurements`;
      this.logger.log(`Calling SP Vendor API: ${url} with params: ${JSON.stringify(params)}`);

      // const { data } = await firstValueFrom(
      //   this.httpService.get<SpVendorMeasurementsResponseDto>(url, {
      //     params: {
      //       ...params,
      //       siteId: this.config.siteId,
      //     },
      //     headers: {
      //       'Content-Type': 'application/json',
      //       Authorization: `Bearer ${access_token}`,
      //     },
      //   }),
      // );
      const data = await this.mockGetMeasurements();

      if (data.code !== 10000) {
        this.logger.warn(`SP Vendor API returned error code: ${data.code}, message: ${data.msg}`);
        throw new BadRequestException(`SP Vendor API error: ${data.msg}`);
      }

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        this.logger.error(`SP Vendor API request failed: ${error.message}`, error.stack);
        throw new BadRequestException(
          `Failed to fetch measurements from SP Vendor API: ${error.message}`,
        );
      }

      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.error(`Unexpected error in getMeasurements: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch measurements from SP Vendor API');
    }
  }

  mockGetAlerts(): Promise<SpVendorAlertsResponseDto> {
    const now = new Date();
    const baseTime = now.getTime();
    
    return Promise.resolve({
      code: 10000,
      msg: 'success',
      data: {
        list: [
          // AI Monitoring Alert
          new SpVendorAlertDto({
            category4S: 'ai-monitoring',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'SN-8655078238',
            pushAt: new Date(baseTime).toISOString(),
            alertProperties: {
              alertId: (baseTime).toString(),
              alertStatus: 0,
              alertType: 'smoking-behaviour',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'Smoking behaviour detected',
                'zh-HK': '檢測到抽煙行爲',
                'zh-CN': '检测到抽烟行为',
              },
              alertTime: new Date(baseTime).toISOString(),
            },
            additionalProperties: {
              imageUrl: 'https://example.com/alert1.jpeg',
              notifyRecipient: {
                name: 'Mike',
                phone: '65460369',
              },
              triggerPersonnel: {
                id: 'W1001',
                name: 'Iris',
              },
            },
          }),
          // Smart Monitoring Device Alert
          new SpVendorAlertDto({
            category4S: 'smart-monitoring-device',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'SN-SMD-001',
            pushAt: new Date(baseTime + 1000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 1).toString(),
              alertStatus: 0,
              alertType: 'abnormal-body-temperature',
              alertLevel: 2,
              alertMessage: {
                'en-HK': 'Abnormal body temperature detected',
                'zh-HK': '檢測到異常體溫',
                'zh-CN': '检测到异常体温',
              },
              alertTime: new Date(baseTime + 1000).toISOString(),
              alertNum: 39.5,
            },
            additionalProperties: {
              imageUrl: 'https://example.com/alert2.jpeg',
              notifyRecipient: {
                name: 'John',
                phone: '65460370',
              },
            },
          }),
          // Tower Crane Alert
          new SpVendorAlertDto({
            category4S: 'tower-crane',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'TC-001',
            pushAt: new Date(baseTime + 2000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 2).toString(),
              alertStatus: 0,
              alertType: 'overload',
              alertLevel: 2,
              alertMessage: {
                'en-HK': 'Tower crane overload detected',
                'zh-HK': '塔式起重機超載',
                'zh-CN': '塔式起重机超载',
              },
              alertTime: new Date(baseTime + 2000).toISOString(),
              alertNum: 150,
            },
          }),
          // Confined Space Alert
          new SpVendorAlertDto({
            category4S: 'confined-space',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'CS-001',
            pushAt: new Date(baseTime + 3000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 3).toString(),
              alertStatus: 0,
              alertType: 'low-oxygen',
              alertLevel: 2,
              alertMessage: {
                'en-HK': 'Low oxygen level detected',
                'zh-HK': '檢測到低氧水平',
                'zh-CN': '检测到低氧水平',
              },
              alertTime: new Date(baseTime + 3000).toISOString(),
              alertNum: 18.5,
            },
          }),
          // Lock Key Alert
          new SpVendorAlertDto({
            category4S: 'lock-key',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'LK-001',
            pushAt: new Date(baseTime + 4000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 4).toString(),
              alertStatus: 0,
              alertType: 'unauthorized-access',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'Unauthorized access attempt',
                'zh-HK': '未經授權的訪問嘗試',
                'zh-CN': '未经授权的访问尝试',
              },
              alertTime: new Date(baseTime + 4000).toISOString(),
            },
          }),
          // Scaffold Coupler Alert
          new SpVendorAlertDto({
            category4S: 'scaffold-coupler',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'SC-001',
            pushAt: new Date(baseTime + 5000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 5).toString(),
              alertStatus: 0,
              alertType: 'loose-connection',
              alertLevel: 2,
              alertMessage: {
                'en-HK': 'Loose scaffold connection detected',
                'zh-HK': '檢測到鬆動的腳手架連接',
                'zh-CN': '检测到松动的脚手架连接',
              },
              alertTime: new Date(baseTime + 5000).toISOString(),
            },
          }),
          // Mobile Plant Operation Alert
          new SpVendorAlertDto({
            category4S: 'mobile-plant-operation',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'MP-001',
            pushAt: new Date(baseTime + 6000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 6).toString(),
              alertStatus: 0,
              alertType: 'speeding',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'Vehicle speeding detected',
                'zh-HK': '檢測到車輛超速',
                'zh-CN': '检测到车辆超速',
              },
              alertTime: new Date(baseTime + 6000).toISOString(),
              alertNum: 45,
            },
          }),
          // E-Permit Alert
          new SpVendorAlertDto({
            category4S: 'e-permit',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: '8403438443',
            pushAt: new Date(baseTime + 7000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 7).toString(),
              alertStatus: 0,
              alertType: 'permit-expiring-soon',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'Permit expiring in 2 hours',
                'zh-HK': '許可證將於2小時後到期',
                'zh-CN': '许可证将于2小时后到期',
              },
              alertTime: new Date(baseTime + 7000).toISOString(),
            },
            additionalProperties: {
              notifyRecipient: {
                name: 'Mike',
                phone: '65460369',
              },
            },
          }),
          // Digital Tracking System Alert
          new SpVendorAlertDto({
            category4S: 'digitalised-tracking-system',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: '9125-0007',
            pushAt: new Date(baseTime + 8000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 8).toString(),
              alertStatus: 0,
              alertType: 'equipment-missing',
              alertLevel: 2,
              alertMessage: {
                'en-HK': 'Equipment missing from designated location',
                'zh-HK': '設備從指定位置缺失',
                'zh-CN': '设备从指定位置缺失',
              },
              alertTime: new Date(baseTime + 8000).toISOString(),
            },
            additionalProperties: {
              notifyRecipient: {
                name: 'John',
                phone: '65460370',
              },
            },
          }),
          // MEWP Alert
          new SpVendorAlertDto({
            category4S: 'mewp',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'MEWP-SN-0001',
            pushAt: new Date(baseTime + 9000).toISOString(),
            alertProperties: {
              alertId: (baseTime + 9).toString(),
              alertStatus: 0,
              alertType: 'low-battery',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'MEWP battery level is low',
                'zh-HK': 'MEWP電池電量低',
                'zh-CN': 'MEWP电池电量低',
              },
              alertTime: new Date(baseTime + 9000).toISOString(),
            },
            additionalProperties: {
              notifyRecipient: {
                name: 'Sarah',
                phone: '65460371',
              },
            },
          }),
        ],
      },
    });
  }

  mockGetMeasurements(): Promise<SpVendorMeasurementsResponseDto> {
    const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Hong_Kong' });
    return Promise.resolve({
      code: 10000,
      msg: 'success',
      data: {
        list: [
          new SpVendorMeasurementDto({
            category4S: 'ai-monitoring',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'SN-8655078238',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: true,
                unit: '',
                observedAt: now,
              }),
            ],
            additionalProperties: {
              zoneId: '4390490324',
              coordinateSystem: 'WGS-84',
            },
          }),
          // Smart Monitoring Device - online
          new SpVendorMeasurementDto({
            category4S: 'smart-monitoring-device',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'SMD-SN-001',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'heartRate',
                dataType: 'number',
                value: 120,
                unit: '/min',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'bodyTemperature',
                dataType: 'number',
                value: 37.2,
                unit: 'Cel',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: true,
                unit: '',
                observedAt: now,
              }),
            ],
            additionalMeasurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'bloodOxygen',
                dataType: 'number',
                value: 98,
                unit: '%',
                observedAt: now,
              }),
            ],
            additionalProperties: {
              imageUrl: 'https://example.com/image.jpeg',
              zoneId: '4390490324',
              coordinateSystem: 'WGS-84',
            },
          }),
          // Tower Crane - offline
          new SpVendorMeasurementDto({
            category4S: 'tower-crane',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'TC-SN-001',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'location',
                dataType: 'object',
                value: {
                  longitude: '137.4554',
                  latitude: '28.7887',
                },
                unit: '{lat, long}',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: false,
                unit: '',
                observedAt: now,
              }),
            ],
            additionalProperties: {
              zoneId: '4390490324',
              coordinateSystem: 'WGS-84',
            },
          }),
          // Confined Space - online
          new SpVendorMeasurementDto({
            category4S: 'confined-space',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'CS-SN-001',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'oxygenLevel',
                dataType: 'number',
                value: 20.9,
                unit: '%',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'co2Level',
                dataType: 'number',
                value: 400,
                unit: 'ppm',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: true,
                unit: '',
                observedAt: now,
              }),
            ],
            additionalProperties: {
              zoneId: '4390490325',
              coordinateSystem: 'WGS-84',
            },
          }),
          // Lock & Key - online
          new SpVendorMeasurementDto({
            category4S: 'lock-key',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'LK-SN-001',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'lockStatus',
                dataType: 'string',
                value: 'locked',
                unit: '',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: true,
                unit: '',
                observedAt: now,
              }),
            ],
            additionalProperties: {
              zoneId: '4390490326',
              coordinateSystem: 'WGS-84',
            },
          }),
          // Scaffold Coupler - offline
          new SpVendorMeasurementDto({
            category4S: 'scaffold-coupler',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'SC-SN-001',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'torqueValue',
                dataType: 'number',
                value: 45.5,
                unit: 'Nm',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: false,
                unit: '',
                observedAt: now,
              }),
            ],
            additionalProperties: {
              zoneId: '4390490327',
              coordinateSystem: 'WGS-84',
            },
          }),
          // Mobile Plant Operation - online
          new SpVendorMeasurementDto({
            category4S: 'mobile-plant-operation',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'MPO-SN-001',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'engineHours',
                dataType: 'number',
                value: 1250.5,
                unit: 'hours',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'fuelLevel',
                dataType: 'number',
                value: 75,
                unit: '%',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: true,
                unit: '',
                observedAt: now,
              }),
            ],
            additionalProperties: {
              zoneId: '4390490328',
              coordinateSystem: 'WGS-84',
            },
          }),
        ],
        totalCount: 7,
        pageSize: 10,
        pageNum: 1,
      },
    });
  }
}
