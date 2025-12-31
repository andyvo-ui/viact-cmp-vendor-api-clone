import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';
import { PushAlertDto } from 'src/common/dto/push-alert.dto';
import { UpdateAlertDto } from 'src/common/dto/update-alert.dto';
import { SmartMonitoringAlertsService } from '../../smart-monitoring/services/smart-monitoring-alerts.service';
import { AiMonitoringAlertsService } from '../../ai-monitoring/services/ai-monitoring-alerts.service';
import { ConfinedSpaceAlertsService } from '../../confined-space-monitoring/services/confined-space-alerts.service';
import { LockKeyAlertsService } from '../../lock-key-system/services/lock-key-alerts.service';
import { ScaffoldCouplerAlertsService } from '../../scaffold-coupler-monitoring/services/scaffold-coupler-alerts.service';
import { EPermitAlertsService } from '../../e-permit/services/e-permit-alerts.service';
import { MobilePlantAlertsService } from '../../mobile-plant/services/mobile-plant-alerts.service';
import { TowerCraneAlertsService } from '../../tower-crane/services/tower-crane-alerts.service';
import { MewpAlertsService } from '../../mewp-sgd/services/mewp-alerts.service';
import { DigitalTrackingAlertsService } from '../../digital-tracking/services/digital-tracking-alerts.service';
import { SmartMonitoringDeviceAlert } from 'src/database/models/smart-monitoring-device-alert.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { ConfinedSpaceAlert } from 'src/database/models/confined-space-alert.model';
import { LockKeyAlert } from 'src/database/models/lock-key-alert.model';
import { ScaffoldCouplerAlert } from 'src/database/models/scaffold-coupler-alert.model';
import { EPermitAlert } from 'src/database/models/e-permit-alert.model';
import { MobilePlantDeviceAlert } from 'src/database/models/mobile-plant-alert.model';
import { TowerCraneDeviceAlert } from 'src/database/models/tower-crane-alert.model';
import { MewpAlert } from 'src/database/models/mewp-alert.model';
import { DigitalTrackingAlert } from 'src/database/models/digital-tracking-alert.model';
import { PushAlertDto as SmartMonitoringPushAlertDto } from '../../smart-monitoring/dto/push.alert.param.dto';
import { PushAiAlertDto } from '../../ai-monitoring/dto/push.ai-alert.param.dto';
import { PushAlertDto as ConfinedSpacePushAlertDto } from '../../confined-space-monitoring/dto/push.alert.param.dto';
import { PushAlertDto as LockKeyPushAlertDto } from '../../lock-key-system/dto/push.alert.param.dto';
import { PushScaffoldCouplerAlertDto } from '../../scaffold-coupler-monitoring/dto/push.scaffold-coupler-alert.dto';
import { PushEPermitAlertDto } from '../../e-permit/dto/push-alert.dto';
import { PushMobilePlantAlertDto } from '../../mobile-plant/dto/push-ai-alert.dto';
import { PushTowerCraneAlertDto } from '../../tower-crane/dto/push-ai-alert.dto';
import { PushMewpAlertDto } from '../../mewp-sgd/dto/push.mewp-alert.dto';
import { PushDigitalTrackingAlertDto } from '../../digital-tracking/dto/push.digital-tracking-alert.dto';
import { BaseAlert } from 'src/database/models/base-alert.model';

/**
 * Service for handling unified alert push from SP vendor
 */
@Injectable()
export class UnifiedAlertsService {
  private readonly logger = new Logger(UnifiedAlertsService.name);

  constructor(
    private readonly smartMonitoringAlertsService: SmartMonitoringAlertsService,
    private readonly aiMonitoringAlertsService: AiMonitoringAlertsService,
    private readonly confinedSpaceAlertsService: ConfinedSpaceAlertsService,
    private readonly lockKeyAlertsService: LockKeyAlertsService,
    private readonly scaffoldCouplerAlertsService: ScaffoldCouplerAlertsService,
    private readonly ePermitAlertsService: EPermitAlertsService,
    private readonly mobilePlantAlertsService: MobilePlantAlertsService,
    private readonly towerCraneAlertsService: TowerCraneAlertsService,
    private readonly mewpAlertsService: MewpAlertsService,
    private readonly digitalTrackingAlertsService: DigitalTrackingAlertsService,
    @InjectModel(SmartMonitoringDeviceAlert)
    private smartMonitoringAlertModel: typeof SmartMonitoringDeviceAlert,
    @InjectModel(AiMonitoringDeviceAlert)
    private aiMonitoringAlertModel: typeof AiMonitoringDeviceAlert,
    @InjectModel(ConfinedSpaceAlert)
    private confinedSpaceAlertModel: typeof ConfinedSpaceAlert,
    @InjectModel(LockKeyAlert)
    private lockKeyAlertModel: typeof LockKeyAlert,
    @InjectModel(ScaffoldCouplerAlert)
    private scaffoldCouplerAlertModel: typeof ScaffoldCouplerAlert,
    @InjectModel(EPermitAlert)
    private ePermitAlertModel: typeof EPermitAlert,
    @InjectModel(MobilePlantDeviceAlert)
    private mobilePlantAlertModel: typeof MobilePlantDeviceAlert,
    @InjectModel(TowerCraneDeviceAlert)
    private towerCraneAlertModel: typeof TowerCraneDeviceAlert,
    @InjectModel(MewpAlert)
    private mewpAlertModel: typeof MewpAlert,
    @InjectModel(DigitalTrackingAlert)
    private digitalTrackingAlertModel: typeof DigitalTrackingAlert,
  ) {}

  /**
   * Push alerts from SP vendor payload
   * Routes to appropriate service based on category4S
   */
  async pushAlerts(alerts: PushAlertDto[]): Promise<void> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    // Group alerts by category4S
    const alertsByCategory = this.groupAlertsByCategory(alerts);

    // Process each category
    const promises: Promise<void>[] = [];

    for (const [category, categoryAlerts] of Object.entries(alertsByCategory)) {
      switch (category) {
        case CATEGORY_4S.SMART_MONITORING_DEVICE:
          promises.push(this.processSmartMonitoringAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.AI_MONITORING:
          promises.push(this.processAiMonitoringAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.CONFINED_SPACE:
          promises.push(this.processConfinedSpaceAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.LOCK_KEY:
          promises.push(this.processLockKeyAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.SCAFFOLD_COUPLER:
          promises.push(this.processScaffoldCouplerAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.E_PERMIT:
          promises.push(this.processEPermitAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.MOBILE_PLANT_OPERATION:
          promises.push(this.processMobilePlantAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.TOWER_CRANE:
          promises.push(this.processTowerCraneAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.MEWP:
          promises.push(this.processMewpAlerts(categoryAlerts));
          break;
        case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
          promises.push(this.processDigitalTrackingAlerts(categoryAlerts));
          break;
        default:
          this.logger.warn(`Unsupported category4S: ${category}`);
          throw new BadRequestException(`Unsupported category4S: ${category}`);
      }
    }

    await Promise.all(promises);
  }

  /**
   * Group alerts by category4S
   */
  private groupAlertsByCategory(alerts: PushAlertDto[]): Record<string, PushAlertDto[]> {
    return alerts.reduce(
      (acc, alert) => {
        const category = alert.category4S;
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(alert);
        return acc;
      },
      {} as Record<string, PushAlertDto[]>,
    );
  }

  /**
   * Transform and process Smart Monitoring alerts
   */
  private async processSmartMonitoringAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: SmartMonitoringPushAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);

      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertType: alertType,
        alertLevel: alert.alertProperties.alertLevel,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        alertNum: alert.alertProperties.alertNum,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
              imageUrl: alert.additionalProperties.imageUrl,
              triggerPersonnel: alert.additionalProperties.triggerPersonnel?.name,
            }
          : undefined,
      };
    });

    await this.smartMonitoringAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process AI Monitoring alerts
   */
  private async processAiMonitoringAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: PushAiAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);

      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertType: alertType,
        alertLevel: alert.alertProperties.alertLevel,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
              triggerPersonnel: alert.additionalProperties.triggerPersonnel?.name,
              imageUrl: alert.additionalProperties.imageUrl,
            }
          : undefined,
      };
    });

    await this.aiMonitoringAlertsService.createBatch(dtos, alerts[0].siteId);
  }

  /**
   * Transform and process Confined Space alerts
   */
  private async processConfinedSpaceAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: ConfinedSpacePushAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);

      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        deviceName: '',
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertLevel: alert.alertProperties.alertLevel,
        alertType: alertType,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        alertNum: alert.alertProperties.alertNum,
        thresholdMax: undefined,
        thresholdMin: undefined,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
            }
          : undefined,
      };
    });

    await this.confinedSpaceAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Lock Key alerts
   */
  private async processLockKeyAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: LockKeyPushAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);

      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertLevel: alert.alertProperties.alertLevel,
        alertType: alertType,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
            }
          : undefined,
      };
    });

    await this.lockKeyAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Scaffold Coupler alerts
   */
  private async processScaffoldCouplerAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: PushScaffoldCouplerAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);
      return {
        siteId: alert.siteId,
        cicSiteId: undefined,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertLevel: alert.alertProperties.alertLevel,
        alertType: alertType,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
            }
          : undefined,
      };
    });

    await this.scaffoldCouplerAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process E-Permit alerts
   */
  private async processEPermitAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: PushEPermitAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);
      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        epermitId: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertLevel: alert.alertProperties.alertLevel,
        alertType: alertType,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
            }
          : undefined,
      };
    });

    await this.ePermitAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Mobile Plant alerts
   */
  private async processMobilePlantAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: PushMobilePlantAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);
      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertType: alertType,
        alertLevel: alert.alertProperties.alertLevel,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
              triggerPersonnel: alert.additionalProperties.triggerPersonnel?.name,
              imageUrl: alert.additionalProperties.imageUrl,
            }
          : undefined,
      };
    });

    await this.mobilePlantAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Tower Crane alerts
   */
  private async processTowerCraneAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: PushTowerCraneAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);
      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertType: alertType,
        alertLevel: alert.alertProperties.alertLevel,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
              triggerPersonnel: alert.additionalProperties.triggerPersonnel?.name,
              imageUrl: alert.additionalProperties.imageUrl,
            }
          : undefined,
      };
    });

    await this.towerCraneAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process MEWP alerts
   */
  private async processMewpAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: PushMewpAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);
      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertType: alertType,
        alertLevel: alert.alertProperties.alertLevel,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
            }
          : undefined,
      };
    });

    await this.mewpAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Digital Tracking alerts
   */
  private async processDigitalTrackingAlerts(alerts: PushAlertDto[]): Promise<void> {
    const dtos: PushDigitalTrackingAlertDto[] = alerts.map((alert) => {
      const alertType = String(alert.alertProperties.alertType);
      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushTime: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertType: alertType,
        alertLevel: alert.alertProperties.alertLevel,
        alertMessage: alert.alertProperties.alertMessage,
        alertTime: alert.alertProperties.alertTime,
        metadata: alert.additionalProperties
          ? {
              notifyRecipient: alert.additionalProperties.notifyRecipient
                ? {
                    StaffID: alert.additionalProperties.notifyRecipient.StaffID,
                    name: alert.additionalProperties.notifyRecipient.name,
                    phone: alert.additionalProperties.notifyRecipient.phone,
                  }
                : undefined,
            }
          : undefined,
      };
    });

    await this.digitalTrackingAlertsService.createBatch(dtos);
  }

  /**
   * Get model and category4S for a given category4S value
   */
  private getModelForCategory4S(category4S?: string): any | null {
    if (!category4S) {
      return null;
    }

    switch (category4S) {
      case CATEGORY_4S.SMART_MONITORING_DEVICE:
        return this.smartMonitoringAlertModel;
      case CATEGORY_4S.AI_MONITORING:
        return this.aiMonitoringAlertModel;
      case CATEGORY_4S.CONFINED_SPACE:
        return this.confinedSpaceAlertModel;
      case CATEGORY_4S.LOCK_KEY:
        return this.lockKeyAlertModel;
      case CATEGORY_4S.SCAFFOLD_COUPLER:
        return this.scaffoldCouplerAlertModel;
      case CATEGORY_4S.E_PERMIT:
        return this.ePermitAlertModel;
      case CATEGORY_4S.MOBILE_PLANT_OPERATION:
        return this.mobilePlantAlertModel;
      case CATEGORY_4S.TOWER_CRANE:
        return this.towerCraneAlertModel;
      case CATEGORY_4S.MEWP:
        return this.mewpAlertModel;
      case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
        return this.digitalTrackingAlertModel;
      default:
        throw new BadRequestException(`Unsupported category4S: ${category4S}`);
    }
  }

  /**
   * Update a single alert by alertId
   * Uses category4S parameter to determine which model to search first
   * Falls back to searching other models if not found in specified category
   * Validates user has permission (siteId/cicSiteId match)
   */
  async updateAlert(
    alertId: string,
    updateDto: UpdateAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
    category4S?: string,
  ): Promise<void> {
    if (!userSiteId && !userCicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId to update alerts');
    }

    // Build where clause for search
    const where: any = { alertId };
    if (userSiteId) {
      where.siteId = userSiteId;
    }

    // Determine which model to use first based on category4S
    const model = this.getModelForCategory4S(category4S);
    let foundAlert: any = null;

    // If category4S is provided, search that model first
    if (model) {
      foundAlert = await model.findOne({ where });
    }

    if (!foundAlert) {
      throw new NotFoundException('Not found the alert to update');
    }

    // Update the alert using unified method
    await this.updateAlertFields(foundAlert, updateDto);
  }

  /**
   * Update alert fields (unified method for all alert types)
   */
  private async updateAlertFields(alert: BaseAlert, updateDto: UpdateAlertDto): Promise<void> {
    // Update pushTime
    if (updateDto.pushAt) {
      alert.pushTime = new Date(updateDto.pushAt);
    }

    // Update alert properties
    if (updateDto.alertProperties) {
      if (updateDto.alertProperties.alertStatus !== undefined) {
        alert.alertStatus = updateDto.alertProperties.alertStatus;
      }
      if (updateDto.alertProperties.alertLevel !== undefined) {
        alert.alertLevel = updateDto.alertProperties.alertLevel;
      }
      if (updateDto.alertProperties.alertType) {
        alert.alertType = String(updateDto.alertProperties.alertType);
      }
      if (updateDto.alertProperties.alertMessage) {
        alert.alertMessage = updateDto.alertProperties.alertMessage;
      }
      if (updateDto.alertProperties.alertTime) {
        alert.alertTime = new Date(updateDto.alertProperties.alertTime);
      }
      if (updateDto.alertProperties.alertNum !== undefined) {
        alert.alertNum = updateDto.alertProperties.alertNum;
      }
    }

    // Update additional properties (metadata)
    if (updateDto.additionalProperties) {
      const metadata: any = { ...(alert.metadata || {}) };
      if (updateDto.additionalProperties.imageUrl) {
        metadata.imageUrl = updateDto.additionalProperties.imageUrl;
      }
      if (updateDto.additionalProperties.notifyRecipient) {
        metadata.notifyRecipient = updateDto.additionalProperties.notifyRecipient;
      }
      if (updateDto.additionalProperties.triggerPersonnel) {
        metadata.triggerPersonnel = updateDto.additionalProperties.triggerPersonnel.name;
      }
      alert.set('metadata', metadata);
    }

    await alert.save();
  }
}
