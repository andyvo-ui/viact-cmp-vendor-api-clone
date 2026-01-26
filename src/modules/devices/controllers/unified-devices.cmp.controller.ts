import {
  Controller,
  Get,
  Param,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { UnifiedDevicesService } from '../services/unified-devices.service';
import { QueryUnifiedDeviceDto } from '../dto/query.unified-device.param.dto';
import { UnifiedDevicesListResponseDto } from '../dto/unified-devices-list.response.dto';
import { UnifiedDeviceResponseDto } from '../dto/unified-device.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Unified devices (category4S: "others")
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Unified Devices (CMP)')
@Controller('cmp/unified/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class UnifiedDevicesCmpController {
  constructor(private readonly unifiedDevicesService: UnifiedDevicesService) {}

  /**
   * Get list of Unified devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Unified devices',
    description:
      'Retrieve a paginated list of Unified devices (category4S: "others"). Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Supports filtering by device serial number (deviceSn), date range (from/to filters on pushTime field), keyword search (keyword - searches across deviceSn, deviceName, and id fields), ' +
      'and custom sorting (sortBy: createdAt, pushTime, or deviceName; sortOrder: ASC or DESC, default DESC). ' +
      'Results are paginated with configurable page size.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    type: UnifiedDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(@Query() query: QueryUnifiedDeviceDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.unifiedDevicesService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single Unified device by deviceSn
   * Only returns device if it belongs to the user's site
   */
  @Get('deviceSn/:deviceSn')
  @ApiOperation({
    summary: 'Get Unified device by deviceSn',
    description:
      'Retrieve a single Unified device by its deviceSn. Only returns the device if it belongs to the authenticated user\'s site.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    type: String,
    example: 'SN-8655078237',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: { $ref: '#/components/schemas/UnifiedDeviceResponseDto' },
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
  async getDeviceByDeviceSn(
    @Param('deviceSn') deviceSn: string,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const device = await this.unifiedDevicesService.findByDeviceSnCmp(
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
}
