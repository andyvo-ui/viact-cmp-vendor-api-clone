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
import { ConfinedSpaceDevicesService } from '../services/confined-space-devices.service';
import { QueryConfinedSpaceDeviceDto } from '../dto/query.confined-space-device.param.dto';
import {
  ConfinedSpaceDeviceSingleResponseDto,
  ConfinedSpaceDevicesListResponseDto,
} from '../dto/confined-space-device.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Confined Space devices
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Confined Space (CMP)')
@Controller('cmp/confined-space/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class ConfinedSpaceDevicesCmpController {
  constructor(private readonly confinedSpaceDevicesService: ConfinedSpaceDevicesService) {}

  /**
   * Get list of Confined Space devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Confined Space devices',
    description:
      'Retrieve a paginated list of Confined Space devices. Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, deviceStatus, and sorting.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    type: ConfinedSpaceDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(@Query() query: QueryConfinedSpaceDeviceDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.confinedSpaceDevicesService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single Confined Space device by deviceSn
   * Only returns device if it belongs to the user's site
   * Includes latest measurements
   */
  @Get('deviceSn/:deviceSn')
  @ApiOperation({
    summary: 'Get Confined Space device by deviceSn',
    description:
      'Retrieve a single Confined Space device by its deviceSn. Only returns the device if it belongs to the authenticated user\'s site. Includes latest measurements.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    type: String,
    example: 'CS-DEV-0001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device with latest measurements',
    type: ConfinedSpaceDeviceSingleResponseDto,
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

    const device = await this.confinedSpaceDevicesService.findByDeviceSnCmp(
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
   * Get a single Confined Space device by ID
   * Only returns device if it belongs to the user's site
   * Includes latest measurements
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Confined Space device by ID',
    description:
      'Retrieve a single Confined Space device by its ID. Only returns the device if it belongs to the authenticated user\'s site. Includes latest measurements.',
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
    type: ConfinedSpaceDeviceSingleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found or does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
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

    const device = await this.confinedSpaceDevicesService.findOneCmp(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }
}
