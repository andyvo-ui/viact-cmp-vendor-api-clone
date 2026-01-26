import {
  Controller,
  Get,
  Param,
  Query,
  HttpStatus,
  UseGuards,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { AiMonitoringMeasurementsService } from '../services/ai-monitoring-measurements.service';
import { QueryAiMeasurementDto } from '../dto/query.ai-measurement.param.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for AI Monitoring measurements
 * Used by CMP users to view measurements on dashboard
 * Data access is restricted to user's site (cicSiteId required)
 */
@ApiExcludeController()
@ApiTags('AI Monitoring (CMP)')
@Controller('cmp/ai-monitoring/measurements')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class AiMonitoringMeasurementsCmpController {
  constructor(
    private readonly aiMonitoringMeasurementsService: AiMonitoringMeasurementsService,
  ) {}

  /**
   * Get list of AI Monitoring measurements with pagination and filtering
   * Only returns measurements for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of AI Monitoring measurements',
    description:
      'Retrieve a paginated list of AI Monitoring measurements. Only returns measurements for the authenticated user\'s site (based on user.cicSiteId). Supports filtering by device serial number, measurement type, and date range.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved measurements list',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { type: 'object' } },
            total: { type: 'number', example: 200 },
            page: { type: 'number', example: 1 },
            pageSize: { type: 'number', example: 20 },
            totalPages: { type: 'number', example: 10 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user missing cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getMeasurements(
    @Query() query: QueryAiMeasurementDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userCicSiteId = user.cicSiteId;

    if (!userCicSiteId) {
      throw new BadRequestException('User must have cicSiteId to access measurements');
    }

    const result = await this.aiMonitoringMeasurementsService.findAll(query, undefined, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single AI Monitoring measurement by ID
   * Only returns measurement if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get AI Monitoring measurement by ID',
    description:
      'Retrieve a single AI Monitoring measurement by its ID. Only returns the measurement if it belongs to the authenticated user\'s site.',
  })
  @ApiParam({
    name: 'id',
    description: 'Measurement ID',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved measurement',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: { type: 'object' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Measurement not found or does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getMeasurementById(
    @Param('id', ParseIntPipe) id: number,
    @AuthUser() user: AuthUserType,
  ) {
    const userCicSiteId = user.cicSiteId;

    if (!userCicSiteId) {
      throw new BadRequestException('User must have cicSiteId to access measurements');
    }

    const measurement = await this.aiMonitoringMeasurementsService.findOne(id, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: measurement,
    };
  }
}

