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
import { DigitalTrackingDevicesService } from '../services/digital-tracking-devices.service';
import { QueryDigitalTrackingDeviceDto } from '../dto/query.digital-tracking-device.param.dto';
import {
  DigitalTrackingDeviceSingleResponseDto,
  DigitalTrackingDevicesListResponseDto,
} from '../dto/digital-tracking-device.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Digital Tracking devices
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Digital Tracking (CMP)')
@Controller('cmp/digital-tracking/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class DigitalTrackingDevicesCmpController {
  constructor(private readonly digitalTrackingDevicesService: DigitalTrackingDevicesService) {}

  /**
   * Get list of Digital Tracking devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Digital Tracking devices',
    description:
      'Retrieve a paginated list of Digital Tracking devices. Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, status, certificateStatus, and sorting.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    type: DigitalTrackingDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(
    @Query() query: QueryDigitalTrackingDeviceDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.digitalTrackingDevicesService.findAllCmp(
      query,
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single Digital Tracking device by deviceSn
   * Only returns device if it belongs to the user's site
   */
  @Get('deviceSn/:deviceSn')
  @ApiOperation({
    summary: 'Get Digital Tracking device by deviceSn',
    description:
      'Retrieve a single Digital Tracking device by its deviceSn. Only returns the device if it belongs to the authenticated user\'s site.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    type: String,
    example: '9125-0007',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device',
    type: DigitalTrackingDeviceSingleResponseDto,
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

    const device = await this.digitalTrackingDevicesService.findByDeviceSnCmp(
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

