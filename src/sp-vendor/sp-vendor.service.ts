import { Logger, BadRequestException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { GetSpVendorDevicesDto } from './dto/get-sp-vendor-devices.param.dto';
import { SpVendorDevicesResponseDto } from './dto/sp-vendor-device.dto';
import { GetSpVendorAlertsDto } from './dto/get-sp-vendor-alerts.param.dto';
import { SpVendorAlertsResponseDto, SpVendorAlertDto, SpVendorUpdateAlertDto } from './dto/sp-vendor-alert.dto';
import { GetSpVendorMeasurementsDto } from './dto/get-sp-vendor-measurements.param.dto';
import {
  SpVendorMeasurementsResponseDto,
  SpVendorMeasurementDto,
  SpVendorMeasurementFieldDto,
} from './dto/sp-vendor-measurement.dto';
import { GetSpVendorSoftwareDto } from './dto/get-sp-vendor-software.param.dto';
import { SpVendorSoftwareResponseDto } from './dto/sp-vendor-software.dto';
import { SpVendorConfig, SpVendorTokenResponse } from './interfaces/sp-vendor-config.interface';
import { PushDeviceDto } from 'src/modules/devices/dto/push-device.dto';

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
   * @param options Optional parameters for testing
   * @returns Response containing devices list with pagination info
   */
  async getDevices(params: GetSpVendorDevicesDto, options?: { test?: boolean }): Promise<SpVendorDevicesResponseDto> {
    try {
      // if options.test is true, use mock data
      if (options?.test) {
        return await this.mockGetDevices(params.category4S);
      }

      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
      const url = `${this.config.baseUrl}/api/v1/devices`;
      this.logger.log(`Calling SP Vendor Devices API: ${url} with params: ${JSON.stringify(params)}`);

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

      if (data.code !== 10000) {
        this.logger.warn(`SP Vendor Devices API returned error code: ${data.code}, message: ${data.msg}`);
        throw new BadRequestException(`SP Vendor Devices API error: ${data.msg}`);
      }

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        this.logger.error(`SP Vendor Devices API request failed: ${error.message}`, error.stack);
        throw new BadRequestException(
          `Failed to fetch devices from SP Vendor Devices API: ${error.message}`,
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
   * @param options Optional parameters for testing
   * @returns Response containing alerts list
   */
  async getAlerts(params: GetSpVendorAlertsDto, options?: { test?: boolean }): Promise<SpVendorAlertsResponseDto> {
    try {
      // if options.test is true, use mock data
      if (options?.test) {
        return await this.mockGetAlerts();
      }

      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
      const url = `${this.config.baseUrl}/api/v1/alerts`;
      this.logger.log(`Calling SP Vendor Alerts API: ${url} with params: ${JSON.stringify(params)}`);

      const { data } = await firstValueFrom(
        this.httpService.get<SpVendorAlertsResponseDto>(url, {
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

  /**
   * Update alerts via SP Vendor API
   * @param alerts Array of alert update objects
   * @returns Response from SP Vendor API
   */
  async updateAlerts(alerts: SpVendorUpdateAlertDto[]): Promise<{ code: number; msg: string; data: any }> {
    try {
      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
      const url = `${this.config.baseUrl}/api/v1/alerts`;
      this.logger.log(`Calling SP Vendor Update Alerts API: ${url} with body: ${JSON.stringify(alerts)}`);

      const { data } = await firstValueFrom(
        this.httpService.patch<{ code: number; msg: string; data: any }>(url, alerts, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${access_token}`,
          },
        }),
      );

      if (data.code !== 10000) {
        this.logger.warn(`SP Vendor API returned error code: ${data.code}, message: ${data.msg}`);
        throw new BadRequestException(`SP Vendor API error: ${data.msg}`);
      }

      return data;
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.error(`Unexpected error in updateAlerts: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to update alerts via SP Vendor API');
    }
  }

  mockGetDevices(category4S: string): Promise<SpVendorDevicesResponseDto> {
    return Promise.resolve({
      code: 10000,
      msg: 'success',
      data: {
        totalCount: 7,
        pageNum: 1,
        pageSize: 10,
        list: [
          // AI Monitoring
          new PushDeviceDto({
            category4S: 'ai-monitoring',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'AI-8655078237',
              deviceName: 'AI Monitor 001',
            },
            additionalProperties: {
              remark: 'this is an AI monitoring camera',
            },
          }),
          // Smart Monitoring Device
          new PushDeviceDto({
            category4S: 'smart-monitoring-device',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SM-8655078238',
              deviceName: 'Smart Monitor 001',
            },
            additionalProperties: {
              remark: 'this is a smart monitoring device',
            },
            worker: {
              workerId: '1234567890',
              workerName: 'John Doe',
              phone: '1234567890',
            },
          }),
          // Tower Crane
          new PushDeviceDto({
            category4S: 'tower-crane',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'TC-8655078239',
              deviceName: 'Tower Crane 001',
            },
            machineProperties: {
              machineType: 'Hammerhead',
              machineId: '139209320',
            },
            additionalProperties: {
              remark: 'this is a tower crane',
            },
          }),
          // Mobile Plant Operation
          new PushDeviceDto({
            category4S: 'mobile-plant-operation',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'MP-8655078240',
              deviceName: 'Mobile Plant 001',
            },
            machineProperties: {
              machineType: 'Excavator',
              machineId: '139209325',
            },
            additionalProperties: {
              remark: 'this is a mobile plant operation device',
              streamUrl: 'https://xxxx.flv',
            },
          }),
          // Confined Space
          new PushDeviceDto({
            category4S: 'confined-space',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'CS-8655078243',
              deviceName: 'Confined Space Monitor 001',
              spaceName: 'space 1',
              locationType: 1, // 1-GPS positioning, 2-Floor plan positioning
            },
            additionalProperties: {
              remark: 'this is a confined space monitoring device',
              locationDesc: 'Building A, Floor 3, Room 301',
              locationUrl: 'https://images.sampletemplates.com/wp-content/uploads/2019/11/Webp.net-resizeimage7.jpg',
              planX: '15.5',
              planY: '30.2',
              longitude: '114.17722',
              latitude: '22.32232',
            },
          }),
          // Lock Key
          new PushDeviceDto({
            category4S: 'lock-key',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'LK-8655078242',
              deviceName: 'Lock Key Device 001',
              lockType: 2,
              blnState: 3,
              locationType: 2,
            },
            additionalProperties: {
              remark: 'this is a lock key device',
              locationDesc: 'the second floor',
              locationUrl: 'https://xxxx.jpeg',
              planX: '15',
              planY: '30',
            },
          }),
          // Scaffold Coupler
          new PushDeviceDto({
            category4S: 'scaffold-coupler',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SC-8655078243',
              deviceName: 'Scaffold Coupler 001',
              expirationTime: '2030-01-06T14:40:16+08:00',
              deviceType: 2,
              direction: 'south',
            },
            additionalProperties: {
              locationDesc: 'Building A, Floor 3, Room 301',
              locationUrl: 'https://xxxx.jpeg',
              planX: '15.5',
              planY: '30.2',
              remark: 'this is a scaffold coupler monitoring device',
            },
          }),
          // Mewp 
          new PushDeviceDto({
            category4S: 'mewp',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'M-8655078244',
              deviceName: 'Mewp Device 001',
              deviceType: 2,
              direction: 'south',
            },
            additionalProperties: {
              locationDesc: 'Building A, Floor 3, Room 301',
              locationUrl: 'https://xxxx.jpeg',
              planX: '15.5',
              planY: '30.2',
              remark: 'this is a mewp monitoring device',
            },
          }),
        ].filter((device) => device.category4S === category4S),
      },
    });
  }

  /**
   * Get measurements from SP Vendor API
   * @param params Query parameters for the API request
   * @param options Optional parameters for testing
   * @returns Response containing measurements list
   */
  async getMeasurements(
    params: GetSpVendorMeasurementsDto,
    options?: { test?: boolean }
  ): Promise<SpVendorMeasurementsResponseDto> {
    try {
      // if options.test is true, use mock data
      if (options?.test) {
        return await this.mockGetMeasurements();
      }

      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
      const url = `${this.config.baseUrl}/api/v1/measurements`;
      this.logger.log(`Calling SP Vendor API: ${url} with params: ${JSON.stringify(params)}`);

      const { data } = await firstValueFrom(
        this.httpService.get<SpVendorMeasurementsResponseDto>(url, {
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
              alertId: baseTime.toString(),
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
            deviceSn: 'SM-8655078238',
            pushAt: new Date().toISOString(),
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
              alertTime: new Date().toISOString(),
              alertNum: 39.5,
            },
            additionalProperties: {
              imageUrl: 'https://example.com/alert2.jpeg',
              notifyRecipient: {
                name: 'John',
                phone: '65460370',
              },
              triggerPersonnel: {
                id: 'W1002',
                name: 'Jack',
              },
            },
          }),
          // Tower Crane Alert - People in Lifting Range
          new SpVendorAlertDto({
            category4S: 'tower-crane',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'TC-8655078239',
            pushAt: new Date().toISOString(),
            alertProperties: {
              alertId: (baseTime + 2).toString(),
              alertStatus: 0,
              alertType: 'people-in-lifting-range',
              alertLevel: 2,
              alertMessage: {
                'en-HK': 'There are people in the lifting range',
                'zh-HK': '起重範圍內有人員',
                'zh-CN': '起重范围内有人员',
              },
              alertTime: new Date().toISOString(),
            },
            additionalProperties: {
              imageUrl: 'https://example.com/tower-crane-alert1.jpeg',
              notifyRecipient: {
                name: 'Mike',
                phone: '65460369',
              },
              triggerPersonnel: {
                id: 'W1002',
                name: 'Jack',
              },
            },
          }),
          // Confined Space Alert
          new SpVendorAlertDto({
            category4S: 'confined-space',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'CS-8655078243',
            pushAt: new Date().toISOString(),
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
              alertTime: new Date().toISOString(),
              alertNum: this.generateRandomNumber(5, 30, 1),
            },
            additionalProperties: {
              notifyRecipient: {
                name: 'Mike',
                phone: '65460369',
              },
              thresholdMax: 30,
              thresholdMin: 5,
              workerId: 'W1001',
              bioStatus: this.generateRandomBoolean(),
              sosFlag: this.generateRandomBoolean()
            }
          }),
          // Lock Key Alert
          new SpVendorAlertDto({
            category4S: 'lock-key',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'LK-8655078242',
            pushAt: new Date().toISOString(),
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
              alertTime: new Date().toISOString(),
            },
          }),
          // Scaffold Coupler Alert
          new SpVendorAlertDto({
            category4S: 'scaffold-coupler',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'SC-8655078243',
            pushAt: new Date().toISOString(),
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
              alertTime: new Date().toISOString(),
            },
            additionalProperties: {
              notifyRecipient: {
                name: 'Mike',
                phone: '65460369',
              },
            },
          }),
          // Mobile Plant Operation Alert
          new SpVendorAlertDto({
            category4S: 'mobile-plant-operation',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'MP-8655078240',
            pushAt: new Date().toISOString(),
            alertProperties: {
              alertId: baseTime.toString(),
              alertStatus: 0,
              alertType: 'speeding',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'Vehicle speeding detected',
                'zh-HK': '檢測到車輛超速',
                'zh-CN': '检测到车辆超速',
              },
              alertTime: new Date().toISOString(),
              alertNum: 45,
            },
            additionalProperties: {
              imageUrl: 'https://example.com/mobile-plant-speeding.jpeg',
              notifyRecipient: {
                name: 'Sarah',
                phone: '65460371',
              },
            },
          }),
          // E-Permit Alert
          new SpVendorAlertDto({
            category4S: 'e-permit',
            siteId: 'CIC_SP1',
            cicSiteId: 1,
            deviceSn: 'EP-8655078246',
            pushAt: new Date().toISOString(),
            alertProperties: {
              alertId: (baseTime + 7).toString(),
              alertStatus: 0,
              alertType: 'expired',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'Permit expired',
                'zh-HK': '許可證已過期',
                'zh-CN': '许可证已过期',
              },
              alertTime: new Date().toISOString(),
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
            deviceSn: 'M-8655078244',
            pushAt: new Date().toISOString(),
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
              alertTime: new Date().toISOString(),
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

  private generateRandomNumber(min: number, max: number, decimals: number = 0): number {
    const random = Math.random() * (max - min) + min;
    return decimals > 0 ? Number(random.toFixed(decimals)) : Math.floor(random);
  }

  private generateRandomBoolean(): boolean {
    return Math.random() > 0.5;
  }

  private generateRandomLocation(): { longitude: string; latitude: string } {
    const longitude = this.generateRandomNumber(114.0, 114.3, 6).toString();
    const latitude = this.generateRandomNumber(22.2, 22.5, 6).toString();
    return { longitude, latitude };
  }

  mockGetMeasurements(): Promise<SpVendorMeasurementsResponseDto> {
    const now = new Date().toISOString();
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
                value: this.generateRandomBoolean(),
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
            siteId: 'XPC',
            cicSiteId: 1001,
            deviceSn: 'SM.CIC_SW_005',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'heartRate',
                dataType: 'number',
                value: this.generateRandomNumber(60, 100),
                unit: '/min',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'bodyTemperature',
                dataType: 'number',
                value: this.generateRandomNumber(36.0, 38.0, 1),
                unit: 'Cel',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: this.generateRandomBoolean(),
                unit: '',
                observedAt: now,
              }),
            ],
            additionalMeasurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'bloodOxygen',
                dataType: 'number',
                value: this.generateRandomNumber(95, 100),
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
          new SpVendorMeasurementDto({
            category4S: 'smart-monitoring-device',
            siteId: 'XPC',
            cicSiteId: 1001,
            deviceSn: 'SM.CIC_SW_007',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'heartRate',
                dataType: 'number',
                value: this.generateRandomNumber(60, 100),
                unit: '/min',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'bodyTemperature',
                dataType: 'number',
                value: this.generateRandomNumber(36.0, 38.0, 1),
                unit: 'Cel',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: this.generateRandomBoolean(),
                unit: '',
                observedAt: now,
              }),
            ],
            additionalMeasurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'bloodOxygen',
                dataType: 'number',
                value: this.generateRandomNumber(95, 100),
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
            deviceSn: 'TC-8655078239',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'location',
                dataType: 'object',
                value: this.generateRandomLocation(),
                unit: '{lat, long}',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: this.generateRandomBoolean(),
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
            deviceSn: 'CS-8655078243',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'oxygenLevel',
                dataType: 'number',
                value: this.generateRandomNumber(19.0, 21.0, 1),
                unit: '%',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'co2Level',
                dataType: 'number',
                value: this.generateRandomNumber(300, 500),
                unit: 'ppm',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: this.generateRandomBoolean(),
                unit: '',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'location',
                dataType: 'object',
                value: this.generateRandomLocation(),
                unit: '{lat,long}',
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
            deviceSn: 'LK-8655078242',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'lockEvent',
                dataType: 'string',
                value: this.generateRandomBoolean() ? 'locked' : 'unlocked',
                unit: '',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'battery',
                dataType: 'number',
                value: this.generateRandomNumber(0, 100),
                unit: '%',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'signalStrength',
                dataType: 'number',
                value: this.generateRandomNumber(0, 100),
                unit: '%',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: this.generateRandomBoolean(),
                unit: '',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'location',
                dataType: 'object',
                value: this.generateRandomLocation(),
                unit: '{lat, long}',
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
            deviceSn: 'SC-8655078243',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'torqueValue',
                dataType: 'number',
                value: this.generateRandomNumber(30.0, 60.0, 1),
                unit: 'Nm',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: this.generateRandomBoolean(),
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
            deviceSn: 'MP-8655078240',
            pushAt: now,
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'engineHours',
                dataType: 'number',
                value: this.generateRandomNumber(100.0, 5000.0, 1),
                unit: 'hours',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'fuelLevel',
                dataType: 'number',
                value: this.generateRandomNumber(0, 100),
                unit: '%',
                observedAt: now,
              }),
              new SpVendorMeasurementFieldDto({
                metricType: 'onlineStatus',
                dataType: 'boolean',
                value: this.generateRandomBoolean(),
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
        totalCount: 2,
        pageSize: 10,
        pageNum: 1,
      },
    });
  }

  /**
   * Get software data from SP Vendor API
   * @param params Query parameters for the API request (category4S is used as path parameter)
   * @returns Response containing software data list with pagination info
   */
  async getSoftwareData(params: GetSpVendorSoftwareDto, options?: { test?: boolean }): Promise<SpVendorSoftwareResponseDto> {
    try {
      // if options.test is true, use mock data
      if (options?.test) {
        return await this.mockGetSoftwareData(params.category4S);
      }

      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
      const url = `${this.config.baseUrl}/api/v1/software/${params.category4S}`;
      this.logger.log(`Calling SP Vendor API: ${url} with params: ${JSON.stringify(params)}`);

      const { data } = await firstValueFrom(
        this.httpService.get<SpVendorSoftwareResponseDto>(url, {
          params: {
            siteId: params.siteId,
            cicSiteId: params.cicSiteId,
            startTime: params.startTime,
            endTime: params.endTime,
            pageNum: params.pageNum,
            pageSize: params.pageSize,
          },
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${access_token}`,
          },
        }),
      );

      if (data.code !== 10000) {
        this.logger.warn(`SP Vendor API returned error code: ${data.code}, message: ${data.msg}`);
        throw new BadRequestException(`SP Vendor API error: ${data.msg}`);
      }

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        this.logger.error(`SP Vendor API request failed: ${error.message}`, error.stack);
        throw new BadRequestException(
          `Failed to fetch software data from SP Vendor API: ${error.message}`,
        );
      }

      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.error(`Unexpected error in getSoftwareData: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch software data from SP Vendor API');
    }
  }

  mockGetSoftwareData(category4S: string): Promise<SpVendorSoftwareResponseDto> {
    const mockData: any[] = [];

    if (category4S === 'e-permit') {
      mockData.push({
        siteId: 'CIC_SP1',
        cicSiteId: 1,
        epermitProperties: {
          epermitId: 'EP-8655078246',
          epermitName: 'E-Permit System 001',
          epermitUrl: 'https://example.com/e-permit.pdf',
          epermitStatus: 1,
          expirationTime: '2025-01-10T00:00:01+08:00',
          createTime: '2025-01-03T10:19:32+08:00',
        },
        additionalProperties: {
          remark: 'this is a e-permit device',
        },
      });
    } else if (category4S === 'digitalised-tracking-system') {
      mockData.push({
        siteId: 'CIC_SP1',
        cicSiteId: 1,
        plantToolProperties: {
          deviceSn: 'DT-8655078247',
          deviceStatus: 1,
          machineId: '1504855704',
          machineType: '145',
          type: 1,
          operators: 'zhangsan,lisi',
          entryDate: '2023-11-19T12:00:00+08:00',
          departureDate: '2023-11-19T12:00:00+08:00',
          checkStatus: 1,
          imageUrl: 'https://customindz-shinobi.s3.ap-southeast-1.amazonaws.com/fd7b60ee-919d-4be4-ac53-b854190aedfc.png',
          model: 'DGA402',
          safeLoad: '27.82T',
          brand: 'Makita',
          voltage: 2,
          manufacturer: 'test manufacturer',
          certificateNumber: 'C0001',
          certificateStartDate: '2025-04-08T00:00:00+08:00',
          certificateEndDate: '2026-04-08T00:00:00+08:00',
          certificateStatus: 0,
          inspectorId: 4839480343,
          inspectorName: 'kris',
          manufactureDate: '2025-04-08T00:00:00+08:00',
          creator: 'kris',
          createTime: '2025-05-16T09:00:01+08:00',
        },
        additionalProperties: {
          qrCode: '403483984',
          size: '10m',
          locationDesc: 'The second floor 204',
          operationManual: 'https://customindz-shinobi.s3.ap-southeast-1.amazonaws.com/fd7b60ee-919d-4be4-ac53-b854190aedfc.png',
          remark: 'this is a digital tracking system device',
        },
      });
    } else if (category4S === 'vr-training') {
      mockData.push({
        siteId: 'CIC_SP1',
        cicSiteId: 1,
        trainingRecordProperties: {
          trainingId: 'P49348934',
          trainingType: 2,
          trainingName: 'process 1',
          disclosingParty: 'roman',
          disclosingRecipient: ['Jack', 'Iris', 'Micky'],
        },
        additionalProperties: {
          remark: 'this is a vr training device',
        },
      });
    }

    return Promise.resolve({
      code: 10000,
      msg: 'success',
      data: {
        totalCount: mockData.length,
        pageNum: 1,
        pageSize: 10,
        list: mockData,
      },
    });
  }
}
