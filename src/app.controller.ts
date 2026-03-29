import {
  Controller,
  Get,
  Put,
  Body,
  HttpStatus,
  Request,
  UseGuards,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GroupingUnitService } from './modules/grouping-unit/grouping-unit.service';
import { UmsAuthGuard } from './auth/guards/ums.auth.guard';
import { RawResponse } from './common/decorators/raw-response.decorator';

@ApiTags('App')
@ApiBearerAuth()
@Controller()
export class AppController {
  constructor(private readonly groupingUnitService: GroupingUnitService) {}

  @Get('v1/authenticated-with-grouping-unit')
  @UseGuards(UmsAuthGuard)
  @RawResponse()
  @ApiOperation({
    summary: 'Get authenticated user profile with grouping unit hierarchy',
    description:
      'Returns the profile of the currently authenticated user along with their associated grouping unit hierarchy from UMS',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User profile with grouping unit retrieved successfully',
  })
  async getProfileWithGroupingUnit(@Request() req): Promise<any> {
    const token = req.headers.authorization?.split(' ')[1];
    const projectId = req.headers['x_project_id_x'] || req.headers['x-project-id'];

    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    return await this.groupingUnitService.fetchProfileWithGroupingUnit(
      token,
      projectId,
    );
  }

  @Put('v2/switch-company')
  @UseGuards(UmsAuthGuard)
  @RawResponse()
  @ApiOperation({
    summary: 'Switch company or grouping unit for the current user',
    description: 'Updates the active company_code and/or grouping_unit_id for the authenticated user in UMS',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Switched successfully' })
  async switchCompany(
    @Request() req,
    @Body('company_code') companyCode?: string,
    @Body('grouping_unit_id') groupingUnitId?: string,
  ): Promise<any> {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) throw new UnauthorizedException('No token provided');

    const username = req.user?.username;
    if (!username) throw new UnauthorizedException('User not identified');

    if (!companyCode && !groupingUnitId) {
      throw new BadRequestException('company_code or grouping_unit_id is required');
    }

    const currentCompanyCode = req.user?.company_code;

    return await this.groupingUnitService.switchCompany(
      username,
      token,
      companyCode,
      groupingUnitId,
      currentCompanyCode,
    );
  }

  @Get('verify-expiry')
  @RawResponse()
  @ApiOperation({
    summary: 'Verify license expiry',
    description: 'Check if the current license is expired',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Expiry status retrieved successfully',
  })
  async verifyExpiry() {
    return { expired: false }; // Mocked for now, as in ECMP
  }
}
