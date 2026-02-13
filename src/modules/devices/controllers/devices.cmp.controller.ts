import { Controller, Get, HttpStatus, Query, UseGuards } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { GetMapDevicesQueryDto } from '../dto/get-map-devices-query.dto';
import { MapDevicesService } from '../services/map-devices.service';
import { MapDevicesListResponseDto } from '../dto/map-devices-list.response.dto';

/**
 * CMP Controller for aggregated devices used by 3D map.
 * Returns all device types (category4S) for the authenticated user's site,
 * without pagination, in a normalized structure.
 */
@ApiTags('Devices (CMP)')
@Controller('cmp/map/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class MapDevicesCmpController {
  constructor(private readonly mapDevicesService: MapDevicesService) {}

  /**
   * Get all devices for CMP 3D map.
   * Scopes data by authenticated user's siteId or cicSiteId.
   */
  @Get()
  @ApiOperation({
    summary: 'Get all devices for CMP 3D map',
    description:
      'Returns a flat list of devices across all supported category4S types for the authenticated user site. ' +
      'Supports filtering by category4S, raw onlineStatus, hasLocation flag, and keyword search (device name / serial number). ' +
      'Results are not paginated; UI is expected to handle the full list.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices for CMP 3D map',
    type: MapDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getMapDevices(
    @Query() query: GetMapDevicesQueryDto,
    @AuthUser() user: AuthUserType,
  ): Promise<MapDevicesListResponseDto> {
    const data = await this.mapDevicesService.getMapDevices(user, query);

    return {
      code: 10000,
      msg: 'success',
      data,
    };
  }
}

