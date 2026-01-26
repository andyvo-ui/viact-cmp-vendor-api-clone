import {
  Controller,
  Get,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { VrTrainingSessionsService } from '../services/vr-training-sessions.service';
import { QueryVrTrainingSessionDto } from '../dto/query.vr-training-session.param.dto';
import {
  VrTrainingSessionsListResponseDto,
  VrTrainingTypesResponseDto,
} from '../dto/vr-training-session.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for VR safety training sessions
 * Used by CMP users to view VR safety training data
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('VR Safety Training (CMP)')
@Controller('cmp/vr-training/sessions')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class VrTrainingSessionsCmpController {
  constructor(
    private readonly vrTrainingSessionsService: VrTrainingSessionsService,
  ) { }

  /**
   * Get list of VR safety training sessions
   * Only returns sessions for the user's site
   * Supports optional keyword search and training type filter
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of VR safety training sessions',
    description:
      "Retrieve all VR safety training sessions for the authenticated user's site (based on user.siteId or user.cicSiteId). " +
      'Supports keyword search across trainingId, trainingName, and processorName fields (case-insensitive partial match). ' +
      'Supports optional filtering by trainingType (1 - Quality and Technical Briefing, 2 - Safety Training Briefing). ' +
      'Results are ordered by createdAt in descending order (newest first).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved VR safety training sessions list',
    type: VrTrainingSessionsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user missing siteId/cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getVrTrainingSessions(
    @Query() query: QueryVrTrainingSessionDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const sessions = await this.vrTrainingSessionsService.findAllCmp(
      query,
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: sessions,
    };
  }

  /**
   * Get all available training types for the user's site
   */
  @Get('training-types')
  @ApiOperation({
    summary: 'Get all VR training types for the user site',
    description:
      "Retrieve the list of distinct training types that exist in VR safety training sessions for the authenticated user's site. " +
      'Training types are returned as an array of numbers, sorted in ascending order. ' +
      'Common training type values: 1 (Quality and Technical Briefing), 2 (Safety Training Briefing). ' +
      'Only training types that have at least one session for the user site are returned.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved VR training types',
    type: VrTrainingTypesResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'User missing siteId/cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getVrTrainingTypes(@AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const trainingTypes =
      await this.vrTrainingSessionsService.findAllTrainingTypesCmp(
        userSiteId,
        userCicSiteId,
      );

    return {
      code: 10000,
      msg: 'success',
      data: trainingTypes,
    };
  }
}

