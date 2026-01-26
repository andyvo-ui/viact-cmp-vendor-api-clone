import { Controller, Get, HttpStatus, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, ApiExcludeController } from '@nestjs/swagger';
import { MewpDevicesService } from '../services/mewp-devices.service';
import { GetMewpDevicesDto } from '../dto/get-mewp-devices.dto';
import { PaginationResponseDto } from 'src/common/dto/pagination.response.dto';
import { MewpDeviceResponseDto } from '../dto/mewp-device.response.dto';
import { MewpDevicePaginationResponseDto } from '../dto/mewp-device-pagination.response.dto';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { UseGuards } from '@nestjs/common';

@ApiExcludeController()
@UseGuards(UmsAuthGuard)
@ApiTags('MEWP (CMP)')
@Controller('cmp/mewp/devices')
@ApiBearerAuth()
export class MewpDevicesController {
  constructor(private readonly mewpDevicesService: MewpDevicesService) { }

  @Get()
  @ApiOperation({
    summary: 'Get list of MEWP devices',
    description: 'Retrieve a paginated list of MEWP devices with optional search by keyword.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of MEWP devices retrieved successfully',
    type: MewpDevicePaginationResponseDto,
  })
  async getDevices(
    @Query() query: GetMewpDevicesDto,
    @AuthUser() user: AuthUserType,
  ): Promise<PaginationResponseDto<MewpDeviceResponseDto>> {
    return this.mewpDevicesService.findAll(query, user.siteId);
  }
}
