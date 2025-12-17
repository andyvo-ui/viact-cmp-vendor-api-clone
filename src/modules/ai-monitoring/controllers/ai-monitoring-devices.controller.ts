import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AiMonitoringDevicesService } from '../services/ai-monitoring-devices.service';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';

/**
 * Controller for managing AI Monitoring device data
 * 17.1HW-AC-001 Push devices data
 */
@ApiTags('AI Monitoring Devices')
@Controller('measurementTypes/AI_Monitoring/devices')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class AiMonitoringDevicesController {
  constructor(private readonly aiMonitoringDevicesService: AiMonitoringDevicesService) {}

  /**
   * Push AI Monitoring device data (upsert) - batch
   * 17.1HW-AC-001 Push devices data
   */
  @Post()
  // @RequirePermissions(PERMISSIONS.AI_MONITORING_DEVICE?.CREATE ?? PERMISSIONS.SMART_MONITORING_DEVICE.CREATE)
  @ApiOperation({
    summary: 'Push AI Monitoring device data (17.1HW-AC-001)',
    description:
      'Create or update AI Monitoring device data in batch. Each device must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of device objects.',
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
  async pushDevice(
    @Body(new ParseArrayPipe({ items: PushAiMonitoringDeviceDto }))
    devices: PushAiMonitoringDeviceDto[],
  ) {
    await this.aiMonitoringDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
