import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import {
  CATEGORY_4S,
  getCategory4SFromCmpPrefix,
  getCmpPrefixFromCategory4S,
} from 'src/common/constants/category4s.constant';
import { PushAlertDto } from 'src/common/dto/push-alert.dto';
import { UpdateAlertDto } from 'src/common/dto/update-alert.dto';
import { SpVendorUpdateAlertDto } from 'src/sp-vendor/dto/sp-vendor-alert.dto';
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
import { SitesService } from '../../sites/sites.service';
import { SpVendorService } from 'src/sp-vendor/sp-vendor.service';
import { AlertsService } from './alerts.service';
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
import { Transaction } from 'sequelize';
import { PushOtherAlertDto } from '../dto/push.other-alert.dto';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { UnifiedAlert } from 'src/database/models/unified-alert.model';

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
    private readonly sitesService: SitesService,
    private readonly alertsService: AlertsService,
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
    @InjectModel(UnifiedAlert)
    private unifiedAlertModel: typeof UnifiedAlert,
  ) { }

  /**
   * Push alerts from SP vendor payload
   * Routes to appropriate service based on category4S
   * Returns list of cmpAlertIds in format {prefix}.{alertId} (e.g. SM.alert-011, TC.alert-002)
   */
  async pushAlerts(alerts: PushAlertDto[]): Promise<string[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    // Group alerts by category4S
    const alertsByCategory = this.groupAlertsByCategory(alerts);

    // Process each category and collect results
    const promises: Promise<{ category: string; createdAlerts: BaseAlert[] }>[] = [];

    for (const [category, categoryAlerts] of Object.entries(alertsByCategory)) {
      switch (category) {
        case CATEGORY_4S.SMART_MONITORING_DEVICE:
          promises.push(
            this.processSmartMonitoringAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.AI_MONITORING:
          promises.push(
            this.processAiMonitoringAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.CONFINED_SPACE:
          promises.push(
            this.processConfinedSpaceAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.LOCK_KEY:
          promises.push(
            this.processLockKeyAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.SCAFFOLD_COUPLER:
          promises.push(
            this.processScaffoldCouplerAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.E_PERMIT:
          promises.push(
            this.processEPermitAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.MOBILE_PLANT_OPERATION:
          promises.push(
            this.processMobilePlantAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.TOWER_CRANE:
          promises.push(
            this.processTowerCraneAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.MEWP:
          promises.push(
            this.processMewpAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
          promises.push(
            this.processDigitalTrackingAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        case CATEGORY_4S.OTHERS:
          promises.push(
            this.processOthersAlerts(categoryAlerts).then((created) => ({
              category,
              createdAlerts: created,
            })),
          );
          break;
        default:
          this.logger.warn(`Unsupported category4S: ${category}`);
          throw new BadRequestException(`Unsupported category4S: ${category}`);
      }
    }

    const results = await Promise.all(promises);

    const alertIds: string[] = [];
    for (const result of results) {
      const prefix = getCmpPrefixFromCategory4S(result.category);
      if (!prefix) {
        throw new BadRequestException(`No CMP prefix for category4S: ${result.category}`);
      }
      for (const alert of result.createdAlerts) {
        alertIds.push(`${prefix}.${alert.alertId}`);
      }
    }

    return alertIds;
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
  private async processSmartMonitoringAlerts(
    alerts: PushAlertDto[],
  ): Promise<SmartMonitoringDeviceAlert[]> {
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
            triggerPersonnel: alert.additionalProperties.triggerPersonnel,
          }
          : undefined,
      };
    });

    return await this.smartMonitoringAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process AI Monitoring alerts
   */
  private async processAiMonitoringAlerts(
    alerts: PushAlertDto[],
  ): Promise<AiMonitoringDeviceAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.aiMonitoringAlertsService.createBatch(dtos, alerts[0].siteId);
  }

  /**
   * Transform and process Confined Space alerts
   */
  private async processConfinedSpaceAlerts(alerts: PushAlertDto[]): Promise<ConfinedSpaceAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.confinedSpaceAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Lock Key alerts
   */
  private async processLockKeyAlerts(alerts: PushAlertDto[]): Promise<LockKeyAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.lockKeyAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Scaffold Coupler alerts
   */
  private async processScaffoldCouplerAlerts(
    alerts: PushAlertDto[],
  ): Promise<ScaffoldCouplerAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.scaffoldCouplerAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process E-Permit alerts
   */
  private async processEPermitAlerts(alerts: PushAlertDto[]): Promise<EPermitAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.ePermitAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Mobile Plant alerts
   */
  private async processMobilePlantAlerts(
    alerts: PushAlertDto[],
  ): Promise<MobilePlantDeviceAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.mobilePlantAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Tower Crane alerts
   */
  private async processTowerCraneAlerts(alerts: PushAlertDto[]): Promise<TowerCraneDeviceAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.towerCraneAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process MEWP alerts
   */
  private async processMewpAlerts(alerts: PushAlertDto[]): Promise<MewpAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.mewpAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Digital Tracking alerts
   */
  private async processDigitalTrackingAlerts(
    alerts: PushAlertDto[],
  ): Promise<DigitalTrackingAlert[]> {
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
            ...alert.additionalProperties,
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

    return await this.digitalTrackingAlertsService.createBatch(dtos);
  }

  /**
   * Transform and process Others alerts (generic unified alerts)
   */
  private async processOthersAlerts(alerts: PushAlertDto[]): Promise<BaseAlert[]> {
    const dtos: PushOtherAlertDto[] = alerts.map((alert) => {
      const metadata: AlertMetadataDto | undefined = alert.additionalProperties
        ? {
          notifyRecipient: alert.additionalProperties.notifyRecipient
            ? {
              StaffID: alert.additionalProperties.notifyRecipient.StaffID,
              name: alert.additionalProperties.notifyRecipient.name,
              phone: alert.additionalProperties.notifyRecipient.phone,
            }
            : undefined,
          triggerPersonnel: alert.additionalProperties.triggerPersonnel
            ? {
              id: alert.additionalProperties.triggerPersonnel.id,
              name: alert.additionalProperties.triggerPersonnel.name,
            }
            : undefined,
          imageUrl: alert.additionalProperties.imageUrl,
        }
        : undefined;

      return {
        siteId: alert.siteId,
        cicSiteId: alert.cicSiteId,
        deviceSn: alert.deviceSn,
        pushAt: alert.pushAt,
        alertId: alert.alertProperties.alertId,
        alertLevel: alert.alertProperties.alertLevel as AlertLevel,
        alertTime: alert.alertProperties.alertTime,
        alertMessage: alert.alertProperties.alertMessage,
        ...(metadata ? { metadata } : {}),
      };
    });

    return this.alertsService.createBatch(dtos);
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
      case CATEGORY_4S.MOBILE_PLANT_OPERATION:
        return this.mobilePlantAlertModel;
      case CATEGORY_4S.TOWER_CRANE:
        return this.towerCraneAlertModel;
      case CATEGORY_4S.MEWP:
        return this.mewpAlertModel;
      case CATEGORY_4S.E_PERMIT:
          return this.ePermitAlertModel;
      case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
        return this.digitalTrackingAlertModel;
      case CATEGORY_4S.OTHERS:
        return this.unifiedAlertModel;
      default:
        throw new BadRequestException(`Unsupported category4S: ${category4S}`);
    }
  }

  /**
   * Get category4S from model instance
   */
  private getCategory4SFromModel(model: any): string {
    if (model === this.smartMonitoringAlertModel) {
      return CATEGORY_4S.SMART_MONITORING_DEVICE;
    }
    if (model === this.aiMonitoringAlertModel) {
      return CATEGORY_4S.AI_MONITORING;
    }
    if (model === this.confinedSpaceAlertModel) {
      return CATEGORY_4S.CONFINED_SPACE;
    }
    if (model === this.lockKeyAlertModel) {
      return CATEGORY_4S.LOCK_KEY;
    }
    if (model === this.scaffoldCouplerAlertModel) {
      return CATEGORY_4S.SCAFFOLD_COUPLER;
    }
    if (model === this.ePermitAlertModel) {
      return CATEGORY_4S.E_PERMIT;
    }
    if (model === this.mobilePlantAlertModel) {
      return CATEGORY_4S.MOBILE_PLANT_OPERATION;
    }
    if (model === this.towerCraneAlertModel) {
      return CATEGORY_4S.TOWER_CRANE;
    }
    if (model === this.mewpAlertModel) {
      return CATEGORY_4S.MEWP;
    }
    if (model === this.digitalTrackingAlertModel) {
      return CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM;
    }
    throw new BadRequestException('Unknown alert model');
  }

  /**
   * Find alert by alertId across all alert models
   * Returns the alert and its category4S
   * Validates user has permission (siteId/cicSiteId match)
   */
  async findAlertByAlertId(
    alertId: string,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{ alert: BaseAlert; category4S: string }> {
    if (!userSiteId && !userCicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId to find alerts');
    }

    const where: any = { alertId };
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    }

    const models = [
      { model: this.smartMonitoringAlertModel, category4S: CATEGORY_4S.SMART_MONITORING_DEVICE },
      { model: this.aiMonitoringAlertModel, category4S: CATEGORY_4S.AI_MONITORING },
      { model: this.confinedSpaceAlertModel, category4S: CATEGORY_4S.CONFINED_SPACE },
      { model: this.lockKeyAlertModel, category4S: CATEGORY_4S.LOCK_KEY },
      { model: this.scaffoldCouplerAlertModel, category4S: CATEGORY_4S.SCAFFOLD_COUPLER },
      { model: this.ePermitAlertModel, category4S: CATEGORY_4S.E_PERMIT },
      { model: this.mobilePlantAlertModel, category4S: CATEGORY_4S.MOBILE_PLANT_OPERATION },
      { model: this.towerCraneAlertModel, category4S: CATEGORY_4S.TOWER_CRANE },
      { model: this.mewpAlertModel, category4S: CATEGORY_4S.MEWP },
      { model: this.digitalTrackingAlertModel, category4S: CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM },
    ];

    for (const { model, category4S } of models) {
      const alert = await (model as typeof BaseAlert & { findOne: (options: any) => Promise<any> }).findOne({ where });
      if (alert) {
        return { alert: alert as BaseAlert, category4S };
      }
    }

    throw new NotFoundException(`Alert with alertId ${alertId} not found`);
  }

  /**
   * Transform UpdateAlertDto to SP vendor format
   */
  transformToSpVendorFormat(
    alert: BaseAlert,
    updateDto: UpdateAlertDto,
    category4S: string,
  ): SpVendorUpdateAlertDto[] {
    const alertProperties = {
      alertId: alert.alertId,
      alertStatus: updateDto.alertProperties?.alertStatus !== undefined
        ? updateDto.alertProperties.alertStatus
        : alert.alertStatus,
      alertType: updateDto.alertProperties?.alertType || alert.alertType,
      alertLevel: updateDto.alertProperties?.alertLevel !== undefined
        ? updateDto.alertProperties.alertLevel
        : alert.alertLevel,
    };

    const additionalProperties: {
      processTime?: string;
      processPerson?: string;
      processRemarks?: string;
    } = {};
    if (updateDto.additionalProperties) {
      if (updateDto.additionalProperties.processTime) {
        additionalProperties.processTime = updateDto.additionalProperties.processTime;
      }
      if (updateDto.additionalProperties.processPerson) {
        additionalProperties.processPerson = updateDto.additionalProperties.processPerson;
      }
      if (updateDto.additionalProperties.processRemarks) {
        additionalProperties.processRemarks = updateDto.additionalProperties.processRemarks;
      }
    }

    const spVendorPayload: SpVendorUpdateAlertDto = {
      category4S,
      siteId: alert.siteId || String(alert.cicSiteId),
      deviceSn: updateDto.deviceSn || alert.deviceSn,
      pushAt: updateDto.pushAt || alert.pushTime.toISOString(),
      alertProperties,
      ...(Object.keys(additionalProperties).length > 0 ? { additionalProperties } : {}),
    };

    return [spVendorPayload];
  }

  /**
   * Update a single alert by alertId
   * Uses category4S parameter to determine which model to search first
   * Falls back to searching other models if not found in specified category
   * Validates user has permission (siteId/cicSiteId match)
   */
  async updateAlert(
    cmpAlertId: string,
    updateDto: UpdateAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<void> {
    if (!userSiteId && !userCicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId to update alerts');
    }

    const id = cmpAlertId.includes('.')
      ? this.parseCmpAlertId(cmpAlertId).id
      : cmpAlertId;

    // Build where clause for search
    const where: any = { alertId: id };
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    }

    // Determine which model to use first based on category4S
    const model = this.getModelForCategory4S(updateDto.category4S);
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
  /**
   * Update alert media by cmp alert id
   * Parses cmp alert id format {category4S}-{id} and updates the alert's video URL
   * For models with video fields, updates videoUrl and videoUploadedAt
   * For models without video fields, stores videoUrl in metadata
   */
  async updateAlertMedia(
    cmpAlertId: string,
    videoUrl: string,
    pushTime: string,
    userSiteId: string,
  ): Promise<void> {
    const { category4S, id } = this.parseCmpAlertId(cmpAlertId);

    const model = this.getModelForCategory4S(category4S);
    if (!model) {
      throw new BadRequestException(`Unsupported category4S: ${category4S}`);
    }

    const alert = await model.findOne({
      where: { alertId: id, siteId: userSiteId },
    });
    if (!alert) {
      throw new NotFoundException(`Alert with id ${id} not found for category ${category4S}`);
    }

    // Check if model has video fields
    const hasVideoFields = 'videoUrl' in alert && 'videoUploadedAt' in alert;

    if (hasVideoFields) {
      // Update video URL and video uploaded time for models with video fields
      (alert as any).videoUrl = videoUrl;
      (alert as any).videoUploadedAt = new Date(pushTime);
    } else {
      // Store video URL in metadata for models without video fields
      const metadata: any = { ...(alert.metadata || {}) };
      metadata.videoUrl = videoUrl;
      metadata.videoUploadedAt = pushTime;
      alert.set('metadata', metadata);
    }

    await alert.save();
  }

  /**
   * Batch update alert media by cmp alert ids
   */
  async updateAlertsMedia(
    mediaUpdates: Array<{ cmpAlertId: string; videoUrl: string; pushTime: string }>,
    userSiteId: string,
  ): Promise<{ failures: PromiseRejectedResult[] }> {
    if (!Array.isArray(mediaUpdates) || mediaUpdates.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of media updates');
    }

    // Check for duplicate cmpAlertIds in the batch
    const cmpAlertIds = mediaUpdates.map((update) => update.cmpAlertId);
    const uniqueCmpAlertIds = [...new Set(cmpAlertIds)];
    if (uniqueCmpAlertIds.length !== cmpAlertIds.length) {
      throw new BadRequestException('Duplicate cmpAlertIds found in the batch');
    }

    // Process each media update
    const results = await Promise.allSettled(
      mediaUpdates.map((update) =>
        this.updateAlertMedia(update.cmpAlertId, update.videoUrl, update.pushTime, userSiteId),
      ),
    );
    const failures = results.filter((res) => res.status === 'rejected');
    const successes = results.filter((res) => res.status === 'fulfilled');

    return {
      failures: failures.map((res) => res.reason?.message),
    };
  }

  /**
   * Parse cmp alert id format {prefix}.{alertId} (e.g. SM.alert-011, TC.alert-002)
   * Maps prefix to category4S and returns category4S and alertId
   */
  private parseCmpAlertId(cmpAlertId: string): { category4S: string; id: string } {
    try {
      const dotIndex = cmpAlertId.indexOf('.');
      if (dotIndex <= 0 || dotIndex === cmpAlertId.length - 1) {
        throw new BadRequestException(
          `Invalid cmpAlertId format: ${cmpAlertId}. Expected format: {prefix}.{alertId} (e.g. SM.alert-011)`,
        );
      }
      const prefix = cmpAlertId.slice(0, dotIndex);
      const id = cmpAlertId.slice(dotIndex + 1);
      const category4S = getCategory4SFromCmpPrefix(prefix);
      if (!category4S) {
        throw new BadRequestException(`Unknown CMP prefix in cmpAlertId: ${prefix}`);
      }
      return { category4S, id };
    } catch (error) {
      this.logger.error(`Invalid cmpAlertId format: ${cmpAlertId}. Expected format: {prefix}.{alertId} (e.g. SM.alert-011)`, error.message);
    }
    return { category4S: null, id: cmpAlertId };
  }

  /**
   * Update alert via SP vendor API
   * Updates alert in database first, then calls SP vendor to update
   */
  async updateAlertViaSpVendor(
    alertId: string,
    updateDto: UpdateAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<void> {
    if (!userSiteId && !userCicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId to update alerts');
    }

    const model = this.getModelForCategory4S(updateDto.category4S);
    if (!model) {
      throw new BadRequestException(`Unsupported category4S: ${updateDto.category4S}`);
    }

    const where: any = { alertId };
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    }

    const alert = await (model as typeof BaseAlert & { findOne: (options: any) => Promise<any> }).findOne({ where });

    if (!alert) {
      throw new NotFoundException(`Alert with alertId ${alertId} not found`);
    }

    await this.updateAlertFields(alert, updateDto);
    await alert.reload();

    // Update on SP Vendor
    const vendorConfig = await this.sitesService.getVendorKeysBySite(userSiteId, userCicSiteId);
    if (!vendorConfig) {
      throw new BadRequestException('Vendor configuration not found for this site');
    }

    const spVendorService = new SpVendorService({
      baseUrl: vendorConfig.baseUrl,
      oauth2Url: vendorConfig.oauth2Url,
      clientId: vendorConfig.clientId,
      clientSecret: vendorConfig.clientSecret,
      siteId: alert.siteId || String(alert.cicSiteId),
    });

    alert.deviceSn = alert.deviceSn || alert.epermitId;

    const spVendorPayload = this.transformToSpVendorFormat(
      alert,
      updateDto,
      updateDto.category4S
    );

    await spVendorService.updateAlerts(spVendorPayload);
  }
}
