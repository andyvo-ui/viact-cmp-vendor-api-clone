import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { VrSafetyTrainingSession } from 'src/database/models/vr-safety-training-session.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { PushVrTrainingSessionDto } from '../dto/push.vr-training-session.dto';

@Injectable()
export class VrTrainingSessionsService {
  constructor(
    @InjectModel(VrSafetyTrainingSession)
    private readonly sessionModel: typeof VrSafetyTrainingSession,
    private readonly organizationsService: OrganizationsService,
  ) {}

  async upsertBatch(sessions: PushVrTrainingSessionDto[]): Promise<void> {
    if (!Array.isArray(sessions) || sessions.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of sessions');
    }
    const uniqueTrainingIds = [...new Set(sessions.map((session) => session.trainingId))];
    if (uniqueTrainingIds.length !== sessions.length) {
      throw new BadRequestException('Duplicate trainingId detected in request body');
    }

    const resolvedOrgs = await this.organizationsService.batchResolveOrganizationIds(
      sessions.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );
    const resolvedSessions = sessions.map((dto, index) => ({
      ...dto,
      siteId: resolvedOrgs[index].siteId,
      cicSiteId: resolvedOrgs[index].cicSiteId,
    }));
    const payload = resolvedSessions.map((session) => ({
      siteId: session.siteId,
      cicSiteId: session.cicSiteId,
      trainingId: session.trainingId,
      trainingType: session.trainingType,
      trainingName: session.trainingName,
      processorName: session.processorName,
      processObjs: session.processObjs,
    }));

    await this.sessionModel.bulkCreate(payload, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'trainingType',
        'trainingName',
        'processorName',
        'processObjs',
        'updatedAt',
      ],
    });
  }

  async deleteByTrainingIds(trainingIds: string[], cicSiteId: number): Promise<number> {
    if (!Array.isArray(trainingIds) || trainingIds.length === 0) {
      throw new BadRequestException('trainingIds must be a non-empty array');
    }
    const deletedCount = await this.sessionModel.destroy({
      where: { trainingId: trainingIds, cicSiteId },
    });
    return deletedCount;
  }
}
