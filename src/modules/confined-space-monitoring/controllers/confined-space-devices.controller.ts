import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { ConfinedSpaceDevicesService } from '../services/confined-space-devices.service';
import { UpsertConfinedSpaceDeviceDto } from '../dto/upsert.device.param.dto';

/**
 * Controller for managing Confined Space device data
 * 18.1HW-GD-001 Push devices data
 */
@ApiExcludeController()
@ApiTags('Confined Space Monitoring')
@Controller('measurementTypes/Confined_Space/devices')
@ApiBearerAuth()
export class ConfinedSpaceDevicesController {
  constructor(private readonly confinedSpaceDevicesService: ConfinedSpaceDevicesService) {}

  /**
   * Push Confined Space device data (upsert) - batch
   * 18.1HW-GD-001 Push devices data
   */
  @Post()
  @ApiOperation({
    summary: 'Push Confined Space device data (18.1HW-GD-001)',
    description:
      'Create or update Confined Space device data in batch. If deviceSn exists, it updates the record; otherwise, it inserts a new record. Each device must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of device objects.',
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
    type: [UpsertConfinedSpaceDeviceDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'FS8162402058',
            deviceName: 'CEP01',
            spaceName: 'space 1',
            pushTime: '2025-01-06T14:40:16+08:00',
            locationType: 1,
            metadata: {
              locationUrl: 'https://xxxx.jpeg',
              planX: '15',
              planY: '30',
            },
          },
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'FS8162402059',
            deviceName: 'CEP03',
            spaceName: 'space 3',
            pushTime: '2025-01-06T14:40:16+08:00',
            locationType: 1,
            metadata: {
              locationUrl: 'https://xxxx.jpeg',
              planX: '662',
              planY: '342',
            },
          },
        ],
      },
    },
  })
  async pushDevice(
    @Body(new ParseArrayPipe({ items: UpsertConfinedSpaceDeviceDto }))
    devices: UpsertConfinedSpaceDeviceDto[],
  ) {
    await this.confinedSpaceDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}


