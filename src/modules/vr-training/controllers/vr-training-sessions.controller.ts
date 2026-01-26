import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  NotFoundException,
  ParseArrayPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiExcludeController,
} from '@nestjs/swagger';
import { VrTrainingSessionsService } from '../services/vr-training-sessions.service';
import { PushVrTrainingSessionDto } from '../dto/push.vr-training-session.dto';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

@ApiExcludeController()
@ApiTags('VR Safety Training')
@Controller()
@ApiBearerAuth()
export class VrTrainingSessionsController {
  constructor(private readonly vrTrainingSessionsService: VrTrainingSessionsService) {}

  @Post('measurementTypes/VR/training')
  @ApiOperation({
    summary: 'Push VR safety training session data (22.1SW-VR-001)',
    description:
      'Insert or update VR safety training session data in batch. If trainingId exists, it will be updated.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Training data successfully inserted or updated',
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
    type: [PushVrTrainingSessionDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            trainingId: 'P49348934',
            trainingType: 2,
            trainingName: 'process 1',
            processorName: 'roman',
            processObjs: 'training 1',
          },
        ],
      },
    },
  })
  async pushTrainingSessions(
    @Body(new ParseArrayPipe({ items: PushVrTrainingSessionDto }))
    sessions: PushVrTrainingSessionDto[],
  ) {
    await this.vrTrainingSessionsService.upsertBatch(sessions);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  @Delete('VR/deleteProcess')
  @ApiOperation({
    summary: 'Delete VR safety training sessions by trainingIds (22.2SW-VR-002)',
  })
  @ApiQuery({
    name: 'trainingIds',
    required: true,
    description: 'Comma separated list of trainingIds to delete',
    example: 'P49348934,P49348935',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Training sessions successfully deleted',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        deletedCount: { type: 'number', example: 1 },
      },
    },
  })
  async deleteTrainingSessions(
    @Query('trainingIds') trainingIdsParam: string,
    @AuthUser() user: AuthUserType,
  ) {
    const trainingIds = trainingIdsParam
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    const deletedCount = await this.vrTrainingSessionsService.deleteByTrainingIds(
      trainingIds,
      user.siteId,
      user.cicSiteId,
    );
    if (deletedCount === 0) {
      throw new NotFoundException('No training sessions found');
    }

    return {
      code: 10000,
      msg: 'success',
      deletedCount,
    };
  }
}
