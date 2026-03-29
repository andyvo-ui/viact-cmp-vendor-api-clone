import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { IncidentLogSafetyTarget } from 'src/database/models/incident-log-safety-target.model';
import { IncidentLogType } from 'src/database/models/incident-log.model';
import { UpdateSafetyTargetItemDto } from '../dto/update-safety-targets.dto';

@Injectable()
export class IncidentLogsSafetyTargetService {
  constructor(
    @InjectModel(IncidentLogSafetyTarget)
    private readonly incidentLogSafetyTargetModel: typeof IncidentLogSafetyTarget,
  ) {}

  async updateSafetyTargets(
    siteId: string,
    data: UpdateSafetyTargetItemDto[],
  ): Promise<void> {
    const sequelize = this.incidentLogSafetyTargetModel.sequelize;
    const t = await sequelize.transaction();
    try {
      await Promise.all(
        data.map((item) =>
          this.incidentLogSafetyTargetModel.update(
            { target_number: item.target_number },
            { where: { type: item.type, siteId }, transaction: t },
          ),
        ),
      );
      await t.commit();
    } catch (error) {
      await t.rollback();
      throw new InternalServerErrorException(error.message);
    }
  }

  async getSafetyTargets(siteId: string): Promise<any> {
    const defaultSafetyTargets = [
      {
        siteId,
        type: IncidentLogType.PermanentTotalDisability,
        target_number: 12,
      },
      { siteId, type: IncidentLogType.Injury, target_number: 5 },
      { siteId, type: IncidentLogType.NearMiss, target_number: 20 },
      { siteId, type: IncidentLogType.Illness, target_number: 30 },
      {
        siteId,
        type: IncidentLogType.UnsafeActsCondition,
        target_number: 20,
      },
    ];

    const rs = await this.incidentLogSafetyTargetModel.findAll({
      where: { siteId },
    });

    if (rs.length === 0) {
      await this.incidentLogSafetyTargetModel.bulkCreate(
        defaultSafetyTargets as any[],
      );
      return defaultSafetyTargets;
    }

    return rs;
  }
}
