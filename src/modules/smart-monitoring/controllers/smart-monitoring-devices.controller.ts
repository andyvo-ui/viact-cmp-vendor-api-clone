import {
  Controller,
  Get,
  Post,
  Body,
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
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SmartMonitoringDevicesService } from '../services/smart-monitoring-devices.service';
import { UpsertDevicesBatchDto } from '../dto/upsert.devices-batch.param.dto';
import { QueryDeviceDto } from '../dto/list.device.param.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing Smart Monitoring Device data
 * CIC 14.1HW-SW-001 Push devices data
 */
@ApiTags('Smart Monitoring Devices')
@Controller('measurementTypes/Smart_Monitoring_Device/devices')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class SmartMonitoringDevicesController {
  constructor(private readonly smartMonitoringDevicesService: SmartMonitoringDevicesService) {}

  /**
   * Push device data (upsert) - batch operation
   * CIC 14.1HW-SW-001 Push devices data
   */
  @Post()
  @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE.CREATE)
  @ApiOperation({
    summary: 'Push device data (CIC 14.1HW-SW-001)',
    description: 'Insert or update smart monitoring device data in batch. For each device, if deviceSn exists, updates the record; otherwise, creates a new one.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully inserted or updated',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  async upsertDevice(@Body() batchDto: UpsertDevicesBatchDto) {
    await this.smartMonitoringDevicesService.upsertBatch(batchDto.devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Query device data list with pagination
   */
  @Get()
  @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE.READ)
  @ApiOperation({
    summary: 'Query device data list',
    description: 'Retrieve a paginated list of smart monitoring devices with optional filtering',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device list',
  })
  async queryDeviceList(@Query() query: QueryDeviceDto) {
    const result = await this.smartMonitoringDevicesService.findAll(query);
    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get device by ID
   */
  @Get(':id')
  @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE.READ)
  @ApiOperation({
    summary: 'Get device by ID',
    description: 'Retrieve a single smart monitoring device by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Device ID',
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved device',
  })
  async getDeviceById(@Param('id', ParseIntPipe) id: number) {
    const device = await this.smartMonitoringDevicesService.findOne(id);
    return {
      code: 10000,
      msg: 'success',
      data: device,
    };
  }
}

