import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { LockKeyDevicesService } from '../services/lock-key-devices.service';
import { UpsertDeviceDto } from '../dto/upsert.device.param.dto';

/**
 * Controller for managing Lock & Key device data
 * 19.1HW-ELK-001 Push devices data
 */
@ApiExcludeController()
@ApiTags('Lock & Key System')
@Controller('measurementTypes/Lock_and_Key/devices')
@ApiBearerAuth()
export class LockKeyDevicesController {
  constructor(private readonly lockKeyDevicesService: LockKeyDevicesService) {}

  /**
   * Push Lock & Key device data (upsert) - batch
   * 19.1HW-ELK-001 Push devices data
   */
  @Post()
  @ApiOperation({
    summary: 'Push Lock & Key device data (19.1HW-ELK-001)',
    description:
      'Create or update Lock & Key device data in batch. Registers electronic lock devices in hazardous area access control systems. Transmits lock status (binding/disabled/idle), battery levels, and location data (GPS/floor plans) for different lock models. If deviceSn exists, it updates the record; otherwise, it inserts a new record. Each device must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of device objects.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully inserted or updated',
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
    description: 'Invalid request data',
  })
  @ApiBody({
    type: [UpsertDeviceDto],
    examples: {
      'Floor Plan Positioning': {
        summary: 'Floor Plan Positioning (locationType=2)',
        description: 'When locationType is 2, planX and planY are required; longitude/latitude are optional',
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            lockType: 2,
            deviceSn: '791405004873',
            deviceName: 'lock001',
            blnState: 1,
            locationType: 2,
            metadata: {
              locationUrl: 'https://xxxx.jpeg',
              planX: '15',
              planY: '30',
              locationDesc: 'xxx block 2',
            },
          },
        ],
      },
      'GPS Positioning': {
        summary: 'GPS Positioning (locationType=1)',
        description: 'When locationType is 1, longitude and latitude are required; planX/planY are optional',
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            lockType: 2,
            deviceSn: '791405004874',
            deviceName: 'lock002',
            blnState: 1,
            locationType: 1,
            metadata: {
              locationUrl: 'https://xxxx.jpeg',
              longitude: 114.17722,
              latitude: 22.31918,
              locationDesc: 'xxx block 3',
            },
          },
        ],
      },
    },
  })
  async pushDevice(
    @Body(new ParseArrayPipe({ items: UpsertDeviceDto }))
    devices: UpsertDeviceDto[],
  ) {
    await this.lockKeyDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

