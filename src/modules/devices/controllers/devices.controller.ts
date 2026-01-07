import { Controller, Post, Put, Delete, Body, Param, HttpStatus, ParseArrayPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { DevicesService } from '../services/devices.service';
import { PushDeviceDto } from '../dto/push-device.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * Controller for receiving device data from SP vendor
 * Unified endpoint for all device categories
 */
@ApiTags('Devices (v0.12)')
@Controller('devices')
@UseGuards(OAuth2Guard)
@ApiBearerAuth()
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  /**
   * Push device data from SP vendor (unified endpoint)
   * Routes to appropriate service based on category4S
   */
  @Post()
  @ApiOperation({
    summary: 'Push device data from SP vendor',
    description:
      'Receive device data from SP vendor and route to appropriate service based on category4S. ' +
      'Supports multiple device categories: ai-monitoring, confined-space, lock-key, scaffold-coupler, e-permit. ' +
      'Request body is an array of device objects with category4S field.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully processed',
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
    type: [PushDeviceDto],
    examples: {
      AiMonitoring: {
        value: [
          {
            category4S: 'ai-monitoring',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'ai-monitoring 001',
            },
            machineProperties: {
              machineType: 182,
              machineId: '139209320',
            },
            additionalProperties: {
              remark: 'this is ai-monitoring',
              streamUrl: 'https://xxxx.flv',
              locationDesc: 'the second floor',
            },
          },
        ],
      },
      ConfinedSpace: {
        value: [
          {
            category4S: 'confined-space',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'confined-space 001',
              spaceName: 'space 1',
              locationType: 1,
            },
            additionalProperties: {
              remark: 'this is a confined-space',
              locationDesc: 'the second floor',
              locationUrl: 'https://xxxx.jpeg',
              planX: '15',
              planY: '30',
            },
          },
        ],
      },
      LockKey: {
        value: [
          {
            category4S: 'lock-key',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'lock-key 001',
              lockType: 2,
              blnState: 1,
              locationType: 1,
            },
            additionalProperties: {
              remark: 'this is a lock-key',
              locationDesc: 'the second floor',
              locationUrl: 'https://xxxx.jpeg',
              planX: '15',
              planY: '30',
            },
          },
        ],
      },
      ScaffoldCoupler: {
        value: [
          {
            category4S: 'scaffold-coupler',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'scaffold-coupler 001',
              expirationTime: '2025-01-06T14:40:16+08:00',
              deviceType: 1,
              direction: 'south',
            },
            additionalProperties: {
              remark: 'this is a scaffold-coupler',
              locationDesc: 'the second floor',
            },
          },
        ],
      },
      EPermit: {
        value: [
          {
            category4S: 'e-permit',
            siteId: '1693279120646',
            cicSiteId: 4338493849,
            epermitProperties: {
              epermitId: '8403438443',
              epermitName: 'xxx e-permit 1',
              epermitUrl: 'https://xxxxx.pdf',
              epermitStatus: 1,
              expirationTime: '2025-01-10T00:00:01+08:00',
              createTime: '2025-05-16T09:00:01+08:00',
            },
          },
        ],
      },
      SmartMonitoring: {
        value: [
          {
            category4S: 'smart-monitoring-device',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'watch 001',
            },
            worker: {
              workerId: '30054722',
              workerName: 'tom',
              phone: '65460363',
            },
            additionalProperties: {
              remark: 'this is a smart watch',
            },
          },
        ],
      },
      TowerCrane: {
        value: [
          {
            category4S: 'tower-crane',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'tower-crane 001',
            },
            machineProperties: {
              machineType: 182,
              machineId: '139209320',
            },
            additionalProperties: {
              remark: 'this is a tower-crane',
              streamUrl: 'https://xxxx.flv',
            },
          },
        ],
      },
      MobilePlant: {
        value: [
          {
            category4S: 'mobile-plant-operation',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'mobile-plant-operation 001',
            },
            machineProperties: {
              machineType: 182,
              machineId: '139209320',
            },
            additionalProperties: {
              remark: 'this is a mobile-plant-operation',
              streamUrl: 'https://xxxx.flv',
            },
          },
        ],
      },
      Mewp: {
        value: [
          {
            category4S: 'mewp',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'mewp 001',
            },
            additionalProperties: {
              remark: 'this is a mewp',
            },
          },
        ],
      },
      Others: {
        value: [
          {
            category4S: 'others',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            pushAt: '2025-01-06T14:40:16+08:00',
            deviceProperties: {
              deviceSn: 'SN-8655078237',
              deviceName: 'others 001',
            },
          },
        ],
      },
      DigitalizedTracking: {
        value: [
          {
            category4S: 'digitalised-tracking-system',
            siteId: '1693279120646',
            cicSiteId: 4338493849,
            plantToolProperties: {
              machineId: '1504855704',
              machineType: 145,
              type: 1,
              deviceSn: '9125-0007',
              deviceStatus: 1,
              operators: 'zhangsan,lisi',
              entryDate: '2025-05-16',
              departureDate: '2026-05-16',
              imageUrl: 'https://xxxx.jpeg',
              model: 'DGA402',
              safeLoad: '27.82T',
              brand: 'Makita',
              voltage: 2,
              manufacturer: 'test manufacturer',
              manufactureDate: '2025-04-08',
              certificateNumber: 'c0001',
              certificateStartDate: '2025-10-08',
              certificateEndDate: '2026-10-08',
              certificateStatus: 0,
              checkStatus: 1,
              inspectorId: 4839480343,
              inspectorName: 'kris',
              createTime: '2025-05-16T09:00:01+08:00',
              creator: 'kris',
            },
            additionalProperties: {
              qrCode: '403483984',
              size: '10m',
              locationDesc: 'The second floor 204',
              operationManual: 'https://xxxx.pdf',
              remark: '251132VH4578',
            },
          },
        ],
      },
      VrTraining: {
        value: [
          {
            category4S: 'vr-training',
            siteId: '1693279120646',
            cicSiteId: 4338493849,
            trainingRecordProperties: {
              trainingId: 'vr-Training-001',
              trainingType: 1,
              trainingName: 'Safety Training',
              disclosingParty: 'Company A',
              disclosingRecipient: ['John', 'Doe'],
            },
            additionalProperties: {
              remark: '251132VH4578',
            },
          },
        ],
      },
    },
  })
  async pushDevices(
    @Body(new ParseArrayPipe({ items: PushDeviceDto }))
    devices: PushDeviceDto[],
  ) {
    await this.devicesService.pushDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Update device data from SP vendor (unified endpoint)
   * As per CIC SSSS API Framework 5.1.2 Device-002
   */
  @Put(':deviceSn')
  @ApiOperation({
    summary: 'Update device data from SP vendor',
    description:
      'Update existing device data from SP vendor by deviceSn. ' +
      'Device is identified by deviceSn in path parameter. ' +
      'User authentication required - device must belong to user\'s site. ' +
      'Supports all device categories: ai-monitoring, confined-space, lock-key, scaffold-coupler, ' +
      'e-permit, smart-monitoring-device, tower-crane, mobile-plant-operation, mewp, others, ' +
      'digitalized-tracking-system, vr-training.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully updated',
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
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10001 },
        msg: { type: 'string', example: 'The request contains illegal parameters. Please check and try again.' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - Device does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found',
  })
  @ApiBody({
    type: PushDeviceDto,
    examples: {
      AiMonitoring: {
        summary: 'Update AI Monitoring device',
        value: {
          category4S: 'ai-monitoring',
          siteId: '1693279120646',
          cicSiteId: 438493849,
          pushAt: '2025-01-06T14:40:16+08:00',
          deviceProperties: {
            deviceSn: 'SN-8655078237',
            deviceName: 'ai-monitoring 001 updated',
          },
          machineProperties: {
            machineType: 182,
            machineId: '139209320',
          },
          additionalProperties: {
            remark: 'this is ai-monitoring updated',
            streamUrl: 'https://xxxx.flv',
            locationDesc: 'the third floor',
          },
        },
      },
      ConfinedSpace: {
        summary: 'Update Confined Space device',
        value: {
          category4S: 'confined-space',
          siteId: '1693279120646',
          cicSiteId: 438493849,
          pushAt: '2025-01-06T14:40:16+08:00',
          deviceProperties: {
            deviceSn: 'SN-8655078237',
            deviceName: 'confined-space 001 updated',
            spaceName: 'space 1 updated',
            locationType: 1,
          },
          additionalProperties: {
            remark: 'this is a confined-space updated',
            locationDesc: 'the third floor',
          },
        },
      },
    },
  })
  async updateDevice(
    @Param('deviceSn') deviceSn: string,
    @Body() device: PushDeviceDto,
    @AuthUser() user: AuthUserType,
  ) {
    await this.devicesService.updateDevice(deviceSn, device, user.siteId, user.cicSiteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Delete device data from SP vendor (unified endpoint)
   * As per CIC SSSS API Framework 5.1.3 Device-003
   */
  @Delete(':deviceSn')
  @ApiOperation({
    summary: 'Delete device data from SP vendor',
    description:
      'Delete device data from SP vendor by deviceSn. ' +
      'Device is identified by deviceSn in path parameter. ' +
      'User authentication required - device must belong to user\'s site.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully deleted',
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
    description: 'Invalid request data - missing required fields',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10002 },
        msg: { type: 'string', example: 'missing parameters: deviceSn' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - Device does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found',
  })
  async deleteDevice(
    @Param('deviceSn') deviceSn: string,
    @AuthUser() user: AuthUserType,
  ) {
    await this.devicesService.deleteDevice(deviceSn, user.siteId, user.cicSiteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
