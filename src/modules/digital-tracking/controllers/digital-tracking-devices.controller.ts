import { Controller, Post, Body, HttpStatus, ParseArrayPipe, Delete, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiExcludeController,
} from '@nestjs/swagger';
import { DigitalTrackingDevicesService } from '../services/digital-tracking-devices.service';
import { UpsertDigitalTrackingDeviceDto } from '../dto/upsert.digital-tracking-device.param.dto';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * Controller for managing Digital Tracking System device data
 * 21.1SW-DTS-001 Push devices data
 */
@ApiExcludeController()
@ApiTags('Digital Tracking System')
@Controller('')
@ApiBearerAuth()
export class DigitalTrackingDevicesController {
  constructor(private readonly digitalTrackingDevicesService: DigitalTrackingDevicesService) {}

  /**
   * Push Digital Tracking System device data (upsert) - batch
   * 21.1SW-DTS-001 Push devices data
   */
  @Post('measurementTypes/Digitalised_Tracking_System/devices')
  @ApiOperation({
    summary: 'Push Digital Tracking System device data (21.1SW-DTS-001)',
    description:
      'Create or update Digital Tracking System device data in batch. This API enables digital registration and updates for construction equipment, power tools, and ladders across job sites. It captures asset details including certification status, inspection records, technical specifications, and geo-location related metadata. If deviceSn exists, it updates the record; otherwise, it inserts a new record. Each device must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of device objects.',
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
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data',
  })
  @ApiBody({
    type: [UpsertDigitalTrackingDeviceDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            machineId: '1504855704',
            machineType: '145',
            type: 1,
            deviceSn: '9125-0007',
            operators: 'zhangsan,lisi',
            entryDate: '2025-05-16',
            departureDate: '2026-05-16',
            status: 1,
            checkStatus: 1,
            imageUrl: 'https://xxxx.jpeg',
            model: 'DGA402',
            safeLoad: '27.82T',
            brand: 'Makita',
            voltage: 2,
            manufacturer: 'test manufacturer',
            manufacturerDate: '2025-04-08',
            certificateNumber: 'c0001',
            certificateStartDate: '2025-10-08',
            certificateEndDate: '2026-10-08',
            certificateStatus: 0,
            inspectorId: 4839480343,
            inspectorName: 'kris',
            createTime: '2025-05-16T09:00:01+08:00',
            creator: 'kris',
            metadata: {
              qrCode: '403483984',
              size: '10m',
              locationDesc: 'The second floor 204',
              operationManual: 'https://xxxx.pdf',
              remark: 'Registered ladder',
            },
          },
        ],
      },
    },
  })
  async pushDevice(
    @Body(new ParseArrayPipe({ items: UpsertDigitalTrackingDeviceDto }))
    devices: UpsertDigitalTrackingDeviceDto[],
  ) {
    await this.digitalTrackingDevicesService.upsertDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Delete a Digital Tracking System device by deviceSn
   * 21.2SW-DTS-002 Delete device data
   */
  @Delete('/Digitalised_Tracking_System/deleteElecTool/:deviceSn')
  @ApiOperation({
    summary: 'Delete Digital Tracking System device data (21.2SW-DTS-002)',
    description:
      'Securely removes an equipment record from the digital tracking system when tools are decommissioned or removed from service. Accepts the unique device serial number and returns a success confirmation upon deletion, helping maintain accurate equipment inventories across construction sites.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Unique device serial number of the equipment to delete',
    example: '9125-0007',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully deleted (idempotent if not found)',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  async deleteDevice(@Param('deviceSn') deviceSn: string, @AuthUser() user: AuthUserType) {
    await this.digitalTrackingDevicesService.deleteDeviceBySn(
      deviceSn,
      user.siteId,
      user.cicSiteId,
    );
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
