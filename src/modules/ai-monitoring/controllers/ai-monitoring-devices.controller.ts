import { Controller, Post, Body, HttpStatus, ParseArrayPipe, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { AiMonitoringDevicesService } from '../services/ai-monitoring-devices.service';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionGuard } from 'src/auth/guards/permission.guard';
import { IOAuthUser } from 'src/common/interfaces';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Controller for managing AI Monitoring device data
 * 17.1HW-AC-001 Push devices data
 */
@ApiExcludeController()
@ApiTags('AI Monitoring')
@Controller('measurementTypes/AI_Monitoring/devices')
@ApiBearerAuth()
export class AiMonitoringDevicesController {
  constructor(
    private readonly aiMonitoringDevicesService: AiMonitoringDevicesService,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Push AI Monitoring device data (upsert) - batch
   * 17.1HW-AC-001 Push devices data
   */
  @UseGuards(OAuth2Guard, PermissionGuard)
  @RequirePermissions(PERMISSIONS.AI_MONITORING_DEVICE?.CREATE)
  @Post()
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
  @ApiBody({
    type: [PushAiMonitoringDeviceDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'DEV-SN-12345',
            machineId: 'MACHINE-001',
            machineType: '1',
            deviceName: 'AI Monitoring Device 001',
            pushTime: '2024-12-04T10:30:00Z',
            metadata: {
              remark: 'this is a AI Monitoring device',
              streamUrl: 'https://xxxx.flv',
            },
          },
        ],
      },
    },
  })
  async pushDevice(
    @Body(new ParseArrayPipe({ items: PushAiMonitoringDeviceDto }))
    devices: PushAiMonitoringDeviceDto[],
    @AuthUser() authUser: IOAuthUser,
  ) {
    // validate all data must be in the authorized user's site
    await this.sitesService.isAllDataInsertForUsersSites(
      devices.map((dto) => {
        return { siteId: dto.siteId, cicSiteId: dto.cicSiteId };
      }),
      [authUser.siteId],
    );

    await this.aiMonitoringDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
