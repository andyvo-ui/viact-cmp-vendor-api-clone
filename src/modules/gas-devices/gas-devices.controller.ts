import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { GasDevicesService } from './gas-devices.service';

@RawResponse()
@Controller('gas-devices')
@UseGuards(UmsAuthGuard)
export class GasDevicesController {
  constructor(private readonly gasDevicesService: GasDevicesService) {}

  @Get()
  getList(@AuthUser() user: AuthUserType) {
    return this.gasDevicesService.findAll(user.siteId);
  }

  @Get(':id')
  getOne(@Param('id') id: string, @AuthUser() user: AuthUserType) {
    return this.gasDevicesService.findOne(id, user.siteId);
  }
}
