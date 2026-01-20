import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { VrSafetyTrainingSession } from 'src/database/models/vr-safety-training-session.model';
import { SitesService } from '../../sites/sites.service';
import { PushVrTrainingSessionDto } from '../dto/push.vr-training-session.dto';
import { QueryVrTrainingSessionDto } from '../dto/query.vr-training-session.param.dto';

@Injectable()
export class VrTrainingSessionsService {
  constructor(
    @InjectModel(VrSafetyTrainingSession)
    private readonly sessionModel: typeof VrSafetyTrainingSession,
    private readonly sitesService: SitesService,
  ) {}

  async upsertBatch(sessions: PushVrTrainingSessionDto[]): Promise<void> {
    if (!Array.isArray(sessions) || sessions.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of sessions');
    }
    const uniqueTrainingIds = [...new Set(sessions.map((session) => session.trainingId))];
    if (uniqueTrainingIds.length !== sessions.length) {
      throw new BadRequestException('Duplicate trainingId detected in request body');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      sessions.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );
    const resolvedSessions = sessions.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
    }));
    const payload = resolvedSessions.map((session) => ({
      siteId: session.siteId,
      cicSiteId: session.cicSiteId,
      trainingId: session.trainingId,
      trainingType: session.trainingType,
      trainingName: session.trainingName,
      processorName: session.processorName,
      processObjs: session.processObjs,
      metadata: session.metadata,
    }));

    await this.sessionModel.bulkCreate(payload, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'trainingType',
        'trainingName',
        'processorName',
        'processObjs',
        'metadata',
        'updatedAt',
      ],
    });
  }

  async deleteByTrainingIds(
    trainingIds: string[],
    siteId: string,
    cicSiteId: number,
  ): Promise<number> {
    if (!Array.isArray(trainingIds) || trainingIds.length === 0) {
      throw new BadRequestException('trainingIds must be a non-empty array');
    }
    const deletedCount = await this.sessionModel.destroy({
      where: { trainingId: trainingIds, siteId, cicSiteId },
    });
    return deletedCount;
  }

  async findAllCmp(
    query: QueryVrTrainingSessionDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<VrSafetyTrainingSession[]> {
    const { keyword, trainingType } = query;
    if (!userSiteId && !userCicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }
    const where: any = {};
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    }
    if (typeof trainingType === 'number') {
      where.trainingType = trainingType;
    }
    if (keyword) {
      const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
      const keywordLike = `%${escapedKeyword}%`;
      where[Op.or] = [
        { trainingId: { [Op.like]: keywordLike } },
        { trainingName: { [Op.like]: keywordLike } },
        { processorName: { [Op.like]: keywordLike } },
      ];
    }
    const sessions = await this.sessionModel.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });
    return sessions;
  }

  async findAllTrainingTypesCmp(
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<number[]> {
    if (!userSiteId && !userCicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }
    const where: any = {};
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    }
    const records = await this.sessionModel.findAll({
      where,
      attributes: ['trainingType'],
      group: ['trainingType'],
      order: [['trainingType', 'ASC']],
      raw: true,
    });
    return records.map((record: { trainingType: number }) => record.trainingType);
  }
}
