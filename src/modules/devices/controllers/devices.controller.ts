import {
  Controller,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpStatus,
  ParseArrayPipe,
  UseGuards,
  Patch,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { DevicesService } from '../services/devices.service';
import { PushDeviceDto } from '../dto/push-device.dto';
import { UpdateDeviceDto } from '../dto/update-device.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { devicePushExamples, deviceUpdateExamples } from '../../../../api-examples/device.examples';

/**
 * Controller for receiving device data from SP vendor
 * Unified endpoint for all device categories
 */
@ApiTags('Devices (v0.12)')
@Controller('devices')
@UseGuards(OAuth2Guard)
@ApiBearerAuth()
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) { }

  /**
   * Push device data from SP vendor (unified endpoint)
   * Routes to appropriate service based on category4S
   */
  @Post()
  @ApiOperation({
    summary: 'Push device data from SP vendor',
    description:
      'Receive device data from SP vendor and route to appropriate service based on category4S. ' +
      'Supports multiple device categories: ai-monitoring, confined-space, lock-key, scaffold-coupler, e-permit. ' +
      'Request body is an array of device objects with category4S field.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully processed',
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
    description: 'Invalid request data or unsupported category4S',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiBody({
    type: [PushDeviceDto],
    examples: devicePushExamples,
  })
  async pushDevices(
    @Body(new ParseArrayPipe({ items: PushDeviceDto }))
    devices: PushDeviceDto[],
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    // Validate that provided siteId / cicSiteId (if any) match authorized user's site
    devices.forEach((device) => {
      if (device.siteId && userSiteId && device.siteId !== userSiteId) {
        throw new BadRequestException('siteId does not match authorized site');
      }
      if (
        typeof device.cicSiteId === 'number' &&
        typeof userCicSiteId === 'number' &&
        device.cicSiteId !== userCicSiteId
      ) {
        throw new BadRequestException('cicSiteId does not match authorized site');
      }
    });

    // Override site information with authorized user's site to prevent cross-site writes
    devices.forEach((device) => {
      device.cicSiteId = userCicSiteId;
      device.siteId = userSiteId;
    });

    await this.devicesService.createDevices(devices);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Update device data from SP vendor (unified endpoint)
   * As per CIC SSSS API Framework 5.1.2 Device-002
   */
  @Patch(':deviceSn')
  @ApiOperation({
    summary: 'Update device data from SP vendor',
    description:
      'Update existing device data from SP vendor by deviceSn. ' +
      'Device is identified by deviceSn in path parameter. ' +
      'User authentication required - device must belong to user\'s site. ' +
      'Supports all device categories: ai-monitoring, confined-space, lock-key, scaffold-coupler, ' +
      'e-permit, smart-monitoring-device, tower-crane, mobile-plant-operation, mewp, others, ' +
      'digitalized-tracking-system, vr-training.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully updated',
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
    description: 'Invalid request data or unsupported category4S',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10001 },
        msg: { type: 'string', example: 'The request contains illegal parameters. Please check and try again.' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - Device does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found',
  })
  @ApiBody({
    type: UpdateDeviceDto,
    examples: deviceUpdateExamples,
  })
  async updateDevice(
    @Param('deviceSn') deviceSn: string,
    @Body() device: UpdateDeviceDto,
    @AuthUser() user: AuthUserType,
  ) {
    await this.devicesService.updateDevice(deviceSn, device, user.siteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Delete device data from SP vendor (unified endpoint)
   * As per CIC SSSS API Framework 5.1.3 Device-003
   */
  @Delete(':deviceSn')
  @ApiOperation({
    summary: 'Delete device data from SP vendor',
    description:
      'Delete device data from SP vendor by deviceSn. ' +
      'Device is identified by deviceSn in path parameter. ' +
      'User authentication required - device must belong to user\'s site.',
  })
  @ApiParam({
    name: 'deviceSn',
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device data successfully deleted',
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
    description: 'Invalid request data - missing required fields',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10002 },
        msg: { type: 'string', example: 'missing parameters: deviceSn' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - Device does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found',
  })
  async deleteDevice(
    @Param('deviceSn') deviceSn: string,
    @AuthUser() user: AuthUserType,
  ) {
    await this.devicesService.deleteDevice(deviceSn, user.siteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
