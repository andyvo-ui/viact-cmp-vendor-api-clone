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
  ApiParam,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { LockKeyDevicesService } from '../services/lock-key-devices.service';
import { QueryLockKeyDeviceDto } from '../dto/query.lock-key-device.param.dto';
import {
  LockKeyDeviceSingleResponseDto,
  LockKeyDevicesListResponseDto,
} from '../dto/lock-key-device.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Lock & Key devices
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Lock & Key System (CMP)')
@Controller('cmp/lock-key-system/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class LockKeyDevicesCmpController {
  constructor(private readonly lockKeyDevicesService: LockKeyDevicesService) {}

  /**
   * Get list of Lock & Key devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Lock & Key devices',
    description:
      'Retrieve a paginated list of Lock & Key devices. Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, lockType, locationType, blnState, and sorting. Includes latest measurements.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    type: LockKeyDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(@Query() query: QueryLockKeyDeviceDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.lockKeyDevicesService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single Lock & Key device by ID
   * Only returns device if it belongs to the user's site
   * Includes latest measurements
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Lock & Key device by ID',
    description:
      'Retrieve a single Lock & Key device by its ID. Only returns the device if it belongs to the authenticated user\'s site. Includes latest measurements.',
  })
  @ApiParam({
    name: 'id',
    description: 'Device ID',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device with latest measurements',
    type: LockKeyDeviceSingleResponseDto,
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

    const device = await this.lockKeyDevicesService.findOneCmp(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }

  /**
   * Get a single Lock & Key device by deviceSn
   * Only returns device if it belongs to the user's site
   * Includes latest measurements
   */
  @Get('deviceSn/:deviceSn')
  @ApiOperation({
    summary: 'Get Lock & Key device by deviceSn',
    description:
      'Retrieve a single Lock & Key device by its deviceSn. Only returns the device if it belongs to the authenticated user\'s site. Includes latest measurements.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    type: String,
    example: 'LK-DEV-0001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device with latest measurements',
    type: LockKeyDeviceSingleResponseDto,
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

    const device = await this.lockKeyDevicesService.findByDeviceSnCmp(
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
