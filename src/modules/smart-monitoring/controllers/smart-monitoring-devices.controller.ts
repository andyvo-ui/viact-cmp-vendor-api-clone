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
  ParseArrayPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiBody,
  ApiExcludeController,
} from '@nestjs/swagger';
import { SmartMonitoringDevicesService } from '../services/smart-monitoring-devices.service';
import { UpsertDevicesBatchDto } from '../dto/upsert.devices-batch.param.dto';
import { QueryDeviceDto } from '../dto/list.device.param.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { UpsertDeviceDto } from '../dto';

/**
 * Controller for managing Smart Monitoring Device data
 * CIC 14.1HW-SW-001 Push devices data
 */
@ApiExcludeController()
@ApiTags('Smart Monitoring')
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
    description:
      'Insert or update smart monitoring device data in batch. For each device, if deviceSn exists, updates the record; otherwise, creates a new one.',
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
  @ApiBody({
    type: [UpsertDeviceDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'DEV-SN-12345',
            deviceName: 'Smart Monitoring Device 001',
            pushTime: '2024-12-04T10:30:00Z',
            context: {
              workerName: 'John Doe',
              phone: '+852-1234-5678',
              workTrade: 'Electrician',
              ContractorID: 'CONT-001',
              ContractorName: 'ABC Construction Ltd',
              Gender: 'Male',
              Age: '35',
            },
          },
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'DEV-SN-67890',
            deviceName: 'Smart Monitoring Device 002',
            pushTime: '2024-12-04T10:35:00Z',
            context: {
              workerName: 'Jane Smith',
              phone: '+852-9876-5432',
              workTrade: 'Carpenter',
            },
          },
        ],
      },
    },
  })
  async upsertDevice(
    @Body(new ParseArrayPipe({ items: UpsertDeviceDto })) devices: UpsertDeviceDto[],
  ) {
    await this.smartMonitoringDevicesService.upsertBatch(devices);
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
