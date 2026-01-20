import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { ScaffoldCouplerAlert } from 'src/database/models/scaffold-coupler-alert.model';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { PushScaffoldCouplerAlertDto } from '../dto/push.scaffold-coupler-alert.dto';
import { QueryScaffoldCouplerAlertDto } from '../dto/query.scaffold-coupler-alert.param.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from 'src/modules/sites/sites.service';
import { ScaffoldCouplerDevicesService } from './scaffold-coupler-devices.service';

/**
 * Service for managing Scaffold Coupler Alert data
 * API 23.3HW-SCF-003 Push alerts data
 * API 23.4HW-SCF-004 Push alert handling status
 */
@Injectable()
export class ScaffoldCouplerAlertsService {
  constructor(
    @InjectModel(ScaffoldCouplerAlert)
    private readonly alertModel: typeof ScaffoldCouplerAlert,
    @InjectModel(ScaffoldCouplerDevice)
    private readonly deviceModel: typeof ScaffoldCouplerDevice,
    private readonly sitesService: SitesService,
    private readonly scaffoldCouplerDevicesService: ScaffoldCouplerDevicesService,
  ) {}

  private async validateAlertIds(alertIds: string[]): Promise<void> {
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds },
      attributes: ['alertId'],
    });

    if (existingAlerts.length > 0) {
      const existingAlertIds = existingAlerts.map((a) => a.alertId);
      throw new BadRequestException(
        `Alert(s) with alertId(s) ${existingAlertIds.join(', ')} already exist(s)`,
      );
    }
  }

  async createBatch(alerts: PushScaffoldCouplerAlertDto[]): Promise<ScaffoldCouplerAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];
    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    await this.validateAlertIds(uniqueAlertIds);

    const uniqueDeviceSns = [...new Set(alerts.map((dto) => dto.deviceSn))];
    if (uniqueDeviceSns.length > 0) {
      await this.scaffoldCouplerDevicesService.validateDeviceSns(uniqueDeviceSns);
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      alerts.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedAlerts = alerts.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        pushTime: new Date(dto.pushTime),
        alertId: dto.alertId,
        alertLevel: dto.alertLevel,
        alertTime: new Date(dto.alertTime),
        alertType: dto.alertType,
        alertMessage: dto.alertMessage,
        metadata: dto.metadata || null,
      };
    });

    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  async updateHandlingStatus(
    alerts: UpdateAlertHandlingStatusDto[],
  ): Promise<ScaffoldCouplerAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException(
        'Request body must be a non-empty array of alert status updates',
      );
    }

    const alertIds = alerts.map((a) => a.alertId);
    const uniqueAlertIds = [...new Set(alertIds)];
    if (uniqueAlertIds.length !== alertIds.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds },
    });

    if (existingAlerts.length !== alertIds.length) {
      throw new BadRequestException(`Alert(s) with alertId(s): ${alertIds.join(', ')} not found`);
    }

    const results: ScaffoldCouplerAlert[] = [];
    for (const updateDto of alerts) {
      if (updateDto.alertStatus === AlertStatus.PROCESSED && !updateDto.handleTime) {
        throw new BadRequestException(
          `handleTime is required when alertStatus is 2 (Processed) for alertId: ${updateDto.alertId}`,
        );
      }

      const alert = existingAlerts.find((a) => a.alertId === updateDto.alertId);
      if (!alert) {
        continue;
      }

      alert.alertStatus = updateDto.alertStatus;
      if (updateDto.handleTime) {
        alert.handleTime = new Date(updateDto.handleTime);
      }
      await alert.save();

      results.push(alert);
    }

    return results;
  }

  /**
   * Query alerts with site-based filtering, pagination, search, and multiple value filters
   * Filters by user's siteId or cicSiteId
   */
  async findAllCmp(
    query: QueryScaffoldCouplerAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: ScaffoldCouplerAlert[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, ...filters } = query;
    const offset = (page - 1) * pageSize;

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    if (filters.deviceSn) {
      const deviceSnValues = filters.deviceSn.split(',').map((sn) => sn.trim()).filter((sn) => sn);
      if (deviceSnValues.length === 1) {
        where.deviceSn = deviceSnValues[0];
      } else if (deviceSnValues.length > 1) {
        where.deviceSn = { [Op.in]: deviceSnValues };
      }
    }

    if (filters.alertType) {
      const alertTypeValues = filters.alertType.split(',').map((type) => type.trim()).filter((type) => type);
      if (alertTypeValues.length === 1) {
        where.alertType = alertTypeValues[0];
      } else if (alertTypeValues.length > 1) {
        where.alertType = { [Op.in]: alertTypeValues };
      }
    }

    if (filters.alertLevel !== undefined) {
      where.alertLevel = filters.alertLevel;
    }

    if (filters.from || filters.to) {
      where.alertTime = {};
      if (filters.from) {
        where.alertTime[Op.gte] = new Date(filters.from);
      }
      if (filters.to) {
        where.alertTime[Op.lte] = new Date(filters.to);
      }
    }

    if (filters.keyword) {
      const keyword = filters.keyword.trim();
      if (keyword) {
        const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
        const sequelize = this.alertModel.sequelize;
        const escapedJsonKeyword = sequelize?.escape(`%${escapedKeyword}%`) || `'%${escapedKeyword.replace(/'/g, "''")}%'`;
        where[Op.or] = [
          { alertId: { [Op.like]: `%${escapedKeyword}%` } },
          { deviceSn: { [Op.like]: `%${escapedKeyword}%` } },
          { alertType: { [Op.like]: `%${escapedKeyword}%` } },
          Sequelize.literal(
            `JSON_SEARCH(alertMessage, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
          ),
        ];
      }
    }

    const { rows: data, count: total } = await this.alertModel.findAndCountAll({
      where,
      include: [
        {
          model: ScaffoldCouplerDevice,
          as: 'device',
          attributes: ['id', 'deviceName'],
          required: false,
        },
      ],
      limit: pageSize,
      offset,
      order: [['alertTime', 'DESC']],
    });

    const totalPages = Math.ceil(total / pageSize);

   
    return {
      data,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Get all distinct alert types from scaffold coupler alerts
   * Returns unique alertType values that exist in the database
   */
  async findAllAlertTypes(
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<string[]> {
    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const results = await this.alertModel.findAll({
      where,
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('alertType')), 'alertType'],
      ],
      raw: true,
    });

    const alertTypes = results
      .map((result: any) => result.alertType)
      .filter((type: string | null | undefined) => type != null && type !== '')
      .sort();

    return alertTypes;
  }
}
