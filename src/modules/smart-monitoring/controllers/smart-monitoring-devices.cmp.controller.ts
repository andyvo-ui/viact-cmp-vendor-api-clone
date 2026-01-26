import {
  Controller,
  Get,
  Param,
  Query,
  HttpStatus,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { SmartMonitoringDevicesService } from '../services/smart-monitoring-devices.service';
import { QuerySmartMonitoringDeviceDto } from '../dto/query.smart-monitoring-device.param.dto';
import {
  SmartMonitoringDeviceSingleResponseDto,
  SmartMonitoringDevicesListResponseDto,
} from '../dto/smart-monitoring-device.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Smart Monitoring devices
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Smart Monitoring (CMP)')
@Controller('cmp/smart-monitoring/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class SmartMonitoringDevicesCmpController {
  constructor(private readonly smartMonitoringDevicesService: SmartMonitoringDevicesService) {}

  /**
   * Get list of Smart Monitoring devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Smart Monitoring devices',
    description:
      'Retrieve a paginated list of Smart Monitoring devices. Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, onlineStatus, and sorting.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    type: SmartMonitoringDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(@Query() query: QuerySmartMonitoringDeviceDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.smartMonitoringDevicesService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single Smart Monitoring device by deviceSn
   * Only returns device if it belongs to the user's site
   * Includes latest measurements
   */
  @Get('deviceSn/:deviceSn')
  @ApiOperation({
    summary: 'Get Smart Monitoring device by deviceSn',
    description:
      'Retrieve a single Smart Monitoring device by its deviceSn. Only returns the device if it belongs to the authenticated user\'s site. Includes latest measurements.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    type: String,
    example: 'SM-DEV-0001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device with latest measurements',
    type: SmartMonitoringDeviceSingleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found or does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDeviceByDeviceSn(
    @Param('deviceSn') deviceSn: string,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const device = await this.smartMonitoringDevicesService.findByDeviceSnCmp(
      deviceSn,
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }

  /**
   * Get a single Smart Monitoring device by ID
   * Only returns device if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Smart Monitoring device by ID',
    description:
      'Retrieve a single Smart Monitoring device by its ID. Only returns the device if it belongs to the authenticated user\'s site.',
  })
  @ApiParam({
    name: 'id',
    description: 'Device ID',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: { type: 'object' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found or does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDeviceById(
    @Param('id', ParseIntPipe) id: number,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const device = await this.smartMonitoringDevicesService.findOneCmp(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }
}
