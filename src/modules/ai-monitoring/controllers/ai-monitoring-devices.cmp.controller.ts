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
} from '@nestjs/swagger';
import { AiMonitoringDevicesService } from '../services/ai-monitoring-devices.service';
import { QueryAiDeviceDto } from '../dto/query.ai-device.param.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for AI Monitoring devices
 * Used by CMP users to view devices on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiTags('AI Monitoring (CMP)')
@Controller('cmp/ai-monitoring/devices')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class AiMonitoringDevicesCmpController {
  constructor(private readonly aiMonitoringDevicesService: AiMonitoringDevicesService) {}

  /**
   * Get list of AI Monitoring devices with pagination and filtering
   * Only returns devices for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of AI Monitoring devices',
    description:
      'Retrieve a paginated list of AI Monitoring devices. Only returns devices for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by device serial number, machine ID, machine type, and device name search.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved devices list',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { type: 'object' } },
            total: { type: 'number', example: 50 },
            page: { type: 'number', example: 1 },
            pageSize: { type: 'number', example: 20 },
            totalPages: { type: 'number', example: 3 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getDevices(@Query() query: QueryAiDeviceDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.aiMonitoringDevicesService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single AI Monitoring device by ID
   * Only returns device if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get AI Monitoring device by ID',
    description:
      'Retrieve a single AI Monitoring device by its ID. Only returns the device if it belongs to the authenticated user\'s site.',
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

    const device = await this.aiMonitoringDevicesService.findOne(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }
}

