import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

@Controller('v1/smart-eye-groups')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class SmartEyeGroupsController {
  @Get()
  findAll(@AuthUser() _user: AuthUserType) {
    return [];
  }

  @Get('company/:companyCode')
  findByCompany(@Param('companyCode') _companyCode: string) {
    return [];
  }

  @Post()
  create(@AuthUser() _user: AuthUserType, @Body() _body: any) {
    return {};
  }

  @Put(':id')
  update(@Param('id') _id: string, @Body() _body: any) {
    return [1];
  }

  @Delete(':id')
  remove(@Param('id') _id: string) {
    return { deleted: true };
  }
}
