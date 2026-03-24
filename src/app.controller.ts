import {
  Controller,
  Get,
  HttpStatus,
  Request,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GroupingUnitService } from './modules/grouping-unit/grouping-unit.service';
import { UmsAuthGuard } from './auth/guards/ums.auth.guard';

@ApiTags('App')
@ApiBearerAuth()
@Controller()
export class AppController {
  constructor(private readonly groupingUnitService: GroupingUnitService) {}

  @Get('authenticated-with-grouping-unit')
  @UseGuards(UmsAuthGuard)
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

  @Get('verify-expiry')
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
