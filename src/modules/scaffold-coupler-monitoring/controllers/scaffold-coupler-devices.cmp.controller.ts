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
import { ScaffoldCouplerDevicesService } from '../services/scaffold-coupler-devices.service';
import { QueryScaffoldCouplerDeviceDto } from '../dto/query.scaffold-coupler-device.param.dto';
import {
  ScaffoldCouplerDeviceSingleResponseDto,
  ScaffoldCouplerDevicesListResponseDto,
} from '../dto/scaffold-coupler-device.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Scaffold Coupler devices
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Scaffold Coupler Monitoring (CMP)')
@Controller('cmp/scaffold-coupler-monitoring/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class ScaffoldCouplerDevicesCmpController {
  constructor(private readonly scaffoldCouplerDevicesService: ScaffoldCouplerDevicesService) {}

  /**
   * Get list of Scaffold Coupler devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Scaffold Coupler devices',
    description:
      'Retrieve a paginated list of Scaffold Coupler devices. Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, deviceType, direction, and sorting. Includes latest measurements.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    type: ScaffoldCouplerDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(@Query() query: QueryScaffoldCouplerDeviceDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.scaffoldCouplerDevicesService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single Scaffold Coupler device by ID
   * Only returns device if it belongs to the user's site
   * Includes latest measurements
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Scaffold Coupler device by ID',
    description:
      'Retrieve a single Scaffold Coupler device by its ID. Only returns the device if it belongs to the authenticated user\'s site. Includes latest measurements.',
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
    type: ScaffoldCouplerDeviceSingleResponseDto,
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

    const device = await this.scaffoldCouplerDevicesService.findOneCmp(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }
}
