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
import { GetMapDevicesQueryDto } from 'src/modules/devices/dto/get-map-devices-query.dto';
import { MapDevicesListResponseDto } from 'src/modules/devices/dto/map-devices-list.response.dto';
import { MapSoftwareService } from '../services/map-software.service';

/**
 * CMP Controller for aggregated software data used by 3D map.
 * Returns all software category4S types (e-permit, digitalised-tracking-system, vr-training)
 * for the authenticated user's site, without pagination, in the same normalized structure as map devices.
 */
@ApiTags('Software (CMP)')
@Controller('cmp/map/software')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class MapSoftwareCmpController {
  constructor(private readonly mapSoftwareService: MapSoftwareService) {}

  /**
   * Get all software data for CMP 3D map.
   * Scopes data by authenticated user's siteId or cicSiteId.
   * Uses the same request and response DTOs as getMapDevices.
   */
  @Get()
  @ApiOperation({
    summary: 'Get all software data for CMP 3D map',
    description:
      'Returns a flat list of software items (e-permit, digitalised-tracking-system, vr-training) for the authenticated user site. ' +
      'Supports filtering by category4S, onlineStatus, hasLocation flag, and keyword search. ' +
      'Results are not paginated; response shape matches the map devices endpoint.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved software data for CMP 3D map',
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
  async getMapSoftware(
    @Query() query: GetMapDevicesQueryDto,
    @AuthUser() user: AuthUserType,
  ): Promise<MapDevicesListResponseDto> {
    const data = await this.mapSoftwareService.getMapSoftware(user, query);

    return {
      code: 10000,
      msg: 'success',
      data,
    };
  }
}
