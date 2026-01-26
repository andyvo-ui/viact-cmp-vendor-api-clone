import { Controller, Post, Body, HttpStatus, ParseArrayPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { MeasurementsService } from '../services/measurements.service';
import { PushMeasurementDto } from '../dto/push-measurement.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';

/**
 * Controller for receiving measurement data from SP vendor
 * Unified endpoint for all measurement categories
 * API 6.1.1 Measurement-001 Push 4S IoT device's measurement continuously
 */
@ApiTags('Measurements (v0.12)')
@Controller('measurements')
@UseGuards(OAuth2Guard)
@ApiBearerAuth()
export class MeasurementsController {
  constructor(private readonly measurementsService: MeasurementsService) {}

  /**
   * Push measurement data from SP vendor (unified endpoint)
   * Routes to appropriate service based on category4S
   * API 6.1.1 Measurement-001 Push 4S IoT device's measurement continuously
   */
  @Post()
  @ApiOperation({
    summary: 'Push 4S IoT device measurements continuously (API 6.1.1)',
    description:
      'Receive measurement data from SP vendor and route to appropriate service based on category4S. ' +
      'Supports multiple device categories: smart-monitoring-device, ai-monitoring, tower-crane, ' +
      'mobile-plant-operation, confined-space, lock-key, scaffold-coupler. ' +
      'Request body is an array of measurement objects with category4S field.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Measurement data successfully processed',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data or unsupported category4S',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiBody({
    type: [PushMeasurementDto],
    examples: {
      SmartMonitoringDevice: {
        summary: 'Smart Monitoring Device',
        value: [
          {
            category4S: 'smart-monitoring-device',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'ac0003a0550',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
              {
                metricType: 'heartRate',
                dataType: 'number',
                value: 120,
                unit: '/min',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
              {
                metricType: 'bodyTemperature',
                dataType: 'number',
                value: 37.2,
                unit: 'Cel',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
            ],
          },
        ],
      },
      AiMonitoring: {
        summary: 'AI Monitoring',
        value: [
          {
            category4S: 'ai-monitoring',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'AI-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
              {
                metricType: 'location',
                dataType: 'string',
                value: '22.3456, 114.1234',
                unit: 'degree',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
            ],
          },
        ],
      },
      TowerCrane: {
        summary: 'Tower Crane',
        value: [
          {
            category4S: 'tower-crane',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'TC-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
              {
                metricType: 'windSpeed',
                dataType: 'number',
                value: 15.5,
                unit: 'm/s',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
              {
                metricType: 'load',
                dataType: 'number',
                value: 2500,
                unit: 'kg',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
            ],
          },
        ],
      },
      ConfinedSpace: {
        summary: 'Confined Space',
        value: [
          {
            category4S: 'confined-space',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'CS-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
              {
                metricType: 'oxygen',
                dataType: 'number',
                value: 20.9,
                unit: '%',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
              {
                metricType: 'temperature',
                dataType: 'number',
                value: 25.3,
                unit: 'Cel',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
            ],
          },
        ],
      },
      MobilePlant: {
        summary: 'Mobile Plant Operation',
        value: [
          {
            category4S: 'mobile-plant-operation',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'MP-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
              {
                metricType: 'engineTemp',
                dataType: 'number',
                value: 85.5,
                unit: 'Cel',
                observedAt: '2025-01-06T10:30:00+08:00',
              },
            ],
          },
        ],
      },
    },
  })
  async pushMeasurements(
    @Body(new ParseArrayPipe({ items: PushMeasurementDto }))
    measurements: PushMeasurementDto[],
  ) {
    await this.measurementsService.pushMeasurements(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

