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
      const { access_token } = await this.authorize();
      if (!access_token) {
        throw new UnauthorizedException('Access token not found in OAuth2 response');
      }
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
    return Promise.resolve({
      code: 10000,
      msg: 'success',
      data: {
        list: [
          new SpVendorAlertDto({
            category4S: 'ai-monitoring',
            siteId: 'CIC_SP1',
            cicSiteId: 594958493849,
            deviceSn: '868655077658237',
            pushAt: '2025-01-06T14:40:16+08:00',
            alertProperties: {
              alertId: '30284930284',
              alertStatus: 0,
              alertType: 'smoking-behaviour',
              alertLevel: 1,
              alertMessage: {
                'en-HK': 'Smoking behaviour detected',
                'zh-HK': '檢測到抽煙行爲',
                'zh-CN': '检测到抽烟行为',
              },
              alertTime: '2025-01-06T14:40:16+08:00',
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
          new SpVendorAlertDto({
            category4S: 'ai-monitoring',
            siteId: 'CIC_SP1',
            cicSiteId: 594958493849,
            deviceSn: '868655077658238',
            pushAt: '2025-01-06T14:45:20+08:00',
            alertProperties: {
              alertId: '30284930285',
              alertStatus: 0,
              alertType: 'not-wearing-safety-helmet',
              alertLevel: 2,
              alertMessage: {
                'en-HK': 'Not wearing a safety helmet',
                'zh-HK': '未佩戴安全頭盔',
                'zh-CN': '未佩戴安全头盔',
              },
              alertTime: '2025-01-06T14:45:20+08:00',
            },
            additionalProperties: {
              imageUrl: 'https://example.com/alert2.jpeg',
              notifyRecipient: {
                name: 'John',
                phone: '65460370',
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
