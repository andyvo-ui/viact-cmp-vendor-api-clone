import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { TowerCraneDevicesService } from '../services/tower-crane-devices.service';
import { PushTowerCraneDeviceDto } from '../dto/push.tower-crane-device.param.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing Tower Crane device data
 */
@ApiExcludeController()
@ApiTags('Tower Crane')
@Controller('measurementTypes/Tower_Crane/devices')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class TowerCraneDevicesController {
  constructor(private readonly towerCraneDevicesService: TowerCraneDevicesService) {}

  /**
   * Push Tower Crane device data (upsert) - batch
   */
  @Post()
  @RequirePermissions(PERMISSIONS.TOWER_CRANE_DEVICE.CREATE)
  @ApiOperation({
    summary: 'Push Tower Crane device data (15.1 HW-TC-001)',
    description:
      'Create or update Tower Crane device data in batch. Each device must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of device objects.',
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
    type: [PushTowerCraneDeviceDto],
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
              remark: 'this is a Tower AI camera',
              streamUrl: 'https://xxxx.flv',
            },
          },
        ],
      },
    },
  })
  async pushDevice(
    @Body(new ParseArrayPipe({ items: PushTowerCraneDeviceDto }))
    devices: PushTowerCraneDeviceDto[],
  ) {
    await this.towerCraneDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
