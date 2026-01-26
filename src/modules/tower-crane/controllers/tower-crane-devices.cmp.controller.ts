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
import { TowerCraneDevicesService } from '../services/tower-crane-devices.service';
import { QueryTowerCraneDeviceDto } from '../dto/query.tower-crane-device.param.dto';
import { TowerCraneDevicesListResponseDto } from '../dto/tower-crane-device.response.dto';
import { TowerCraneMachineTypesResponseDto } from '../dto/tower-crane-machine-types.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Tower Crane devices
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Tower Crane (CMP)')
@Controller('cmp/tower-crane/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class TowerCraneDevicesCmpController {
  constructor(private readonly towerCraneDevicesService: TowerCraneDevicesService) {}

  /**
   * Get list of Tower Crane devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Tower Crane devices',
    description:
      'Retrieve a paginated list of Tower Crane devices. Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Supports filtering by device serial number (deviceSn), machine type (machineType), date range (from/to filters on pushTime field), keyword search (keyword - searches across machineId, id, deviceName, and deviceSn fields), ' +
      'and custom sorting (sortBy: createdAt, pushTime, or deviceName; sortOrder: ASC or DESC, default DESC). ' +
      'Results are paginated with configurable page size. The response includes the latest measurements for each device.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    type: TowerCraneDevicesListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(@Query() query: QueryTowerCraneDeviceDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.towerCraneDevicesService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get all distinct machine types from Tower Crane devices
   * Only returns machine types for devices in the user's site
   */
  @Get('machine-types')
  @ApiOperation({
    summary: 'Get all Tower Crane machine types',
    description:
      'Retrieve a list of all unique machine types that exist in Tower Crane devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Returns a sorted list of distinct machineType values. Useful for populating dropdowns or filter options in the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved machine types list',
    type: TowerCraneMachineTypesResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getMachineTypes(@AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const machineTypes = await this.towerCraneDevicesService.findAllMachineTypes(
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: machineTypes,
    };
  }

  /**
   * Get a single Tower Crane device by ID
   * Only returns device if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Tower Crane device by ID',
    description:
      'Retrieve a single Tower Crane device by its ID. Only returns the device if it belongs to the authenticated user\'s site (based on user.siteId or user.cicSiteId).',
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
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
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

    const device = await this.towerCraneDevicesService.findOne(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }
}
