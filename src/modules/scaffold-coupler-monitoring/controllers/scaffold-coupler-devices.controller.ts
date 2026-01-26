import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { ScaffoldCouplerDevicesService } from '../services/scaffold-coupler-devices.service';
import { PushScaffoldCouplerDeviceDto } from '../dto/push.scaffold-coupler-device.param.dto';

/**
 * Controller for managing Scaffold Coupler device data
 * 23.1HW-SCF-001 Push devices data
 */
@ApiExcludeController()
@ApiTags('Scaffold Coupler Monitoring')
@Controller('measurementTypes/Scaffold_Coupler/devices')
@ApiBearerAuth()
export class ScaffoldCouplerDevicesController {
  constructor(private readonly scaffoldCouplerDevicesService: ScaffoldCouplerDevicesService) {}

  /**
   * Push Scaffold Coupler device data (upsert) - batch
   * 23.1HW-SCF-001 Push devices data
   */
  @Post()
  @ApiOperation({
    summary: 'Push Scaffold Coupler device data (23.1HW-SCF-001)',
    description:
      'Create or update Scaffold Coupler device data in batch. cicSiteId must be provided. Request body is an array of device objects.',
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
  @ApiBody({
    type: [PushScaffoldCouplerDeviceDto],
    examples: {
      Sample01: {
        value: [
          {
            deviceSn: 'C-N-5-02',
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceName: 'ADT44',
            expirationTime: '2025-01-06T14:40:16+08:00',
            deviceType: 1,
            locationDesc: 'building A floor 2',
            direction: 'south',
          },
        ],
      },
    },
  })
  async pushDevice(
    @Body(new ParseArrayPipe({ items: PushScaffoldCouplerDeviceDto }))
    devices: PushScaffoldCouplerDeviceDto[],
  ) {
    await this.scaffoldCouplerDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}


