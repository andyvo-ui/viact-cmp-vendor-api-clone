import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { MobilePlantDevicesService } from '../services/mobile-plant-devices.service';
import { PushMobilePlantDeviceDto } from '../dto/push.mobile-plant-device.param.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing Mobile Plant device data
 */
@ApiExcludeController()
@ApiTags('Mobile Plant')
@Controller('measurementTypes/Mobile_Plant/devices')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class MobilePlantDevicesController {
  constructor(private readonly mobilePlantDevicesService: MobilePlantDevicesService) {}

  /**
   * Push Mobile Plant device data (upsert) - batch
   */
  @Post()
  @RequirePermissions(PERMISSIONS.MOBILE_PLANT_DEVICE.CREATE)
  @ApiOperation({
    summary: 'Push Mobile Plant device data (16.1HW-MP-001)',
    description:
      'Create or update Mobile Plant device data in batch. Each device must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of device objects.',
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
    type: [PushMobilePlantDeviceDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: '1693279120646',
            cicSiteId: 4348493849,
            deviceSn: 'ac0003a0550',
            deviceName: 'ADT44',
            machineType: '182',
            machineId: '139209320',
            pushTime: '2025-04-21T15:41:43+08:00',
            metadata: {
              remark: 'this is a Mobile Plant AI camera',
              streamUrl: 'https://xxxx.flv',
            },
          },
        ],
      },
    },
  })
  async pushDevice(
    @Body(new ParseArrayPipe({ items: PushMobilePlantDeviceDto }))
    devices: PushMobilePlantDeviceDto[],
  ) {
    await this.mobilePlantDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
