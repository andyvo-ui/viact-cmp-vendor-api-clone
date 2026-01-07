import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';
import { PushDeviceDto } from '../dto/push-device.dto';
import { DeleteDeviceDto } from '../dto/delete-device.dto';
import { AiMonitoringDevicesService } from '../../ai-monitoring/services/ai-monitoring-devices.service';
import { ConfinedSpaceDevicesService } from '../../confined-space-monitoring/services/confined-space-devices.service';
import { LockKeyDevicesService } from '../../lock-key-system/services/lock-key-devices.service';
import { ScaffoldCouplerDevicesService } from '../../scaffold-coupler-monitoring/services/scaffold-coupler-devices.service';
import { EPermitService } from '../../e-permit/services/e-permit.service';
import { SmartMonitoringDevicesService } from '../../smart-monitoring/services/smart-monitoring-devices.service';
import { TowerCraneDevicesService } from '../../tower-crane/services/tower-crane-devices.service';
import { MobilePlantDevicesService } from '../../mobile-plant/services/mobile-plant-devices.service';
import { DigitalTrackingDevicesService } from '../../digital-tracking/services/digital-tracking-devices.service';
import { VrTrainingSessionsService } from '../../vr-training/services/vr-training-sessions.service';
import { PushAiMonitoringDeviceDto } from '../../ai-monitoring/dto/push.ai-monitoring-device.param.dto';
import { UpsertDeviceDto as ConfinedSpaceUpsertDeviceDto } from '../../confined-space-monitoring/dto/upsert.device.param.dto';
import { UpsertDeviceDto as LockKeyUpsertDeviceDto } from '../../lock-key-system/dto/upsert.device.param.dto';
import { PushScaffoldCouplerDeviceDto } from '../../scaffold-coupler-monitoring/dto/push.scaffold-coupler-device.param.dto';
import { UpsertEPermitDto } from '../../e-permit/dto/upsert-e-permit.dto';
import { UpsertDeviceDto as SmartMonitoringUpsertDeviceDto } from '../../smart-monitoring/dto/upsert.device.param.dto';
import { PushTowerCraneDeviceDto } from '../../tower-crane/dto/push.tower-crane-device.param.dto';
import { PushMobilePlantDeviceDto } from '../../mobile-plant/dto/push.mobile-plant-device.param.dto';
import { UpsertDigitalTrackingDeviceDto } from '../../digital-tracking/dto/upsert.digital-tracking-device.param.dto';
import { PushVrTrainingSessionDto } from '../../vr-training/dto/push.vr-training-session.dto';
import { LocationType } from '../../confined-space-monitoring/enums/location-type.enum';
import { LockType } from '../../lock-key-system/enums/lock-type.enum';
import { LockState } from '../../lock-key-system/enums/lock-state.enum';
import { EPermitStatus } from '../../e-permit/enums/e-permit-status.enum';
import { EquipmentType } from '../../digital-tracking/enums/equipment-type.enum';
import { InspectionStatus } from '../../digital-tracking/enums/inspection-status.enum';
import { VoltageType } from '../../digital-tracking/enums/voltage.enum';
import { CertificateStatus } from '../../digital-tracking/enums/certificate-status.enum';
import { Model } from 'sequelize';

/**
 * Service for handling unified device push from SP vendor
 */
@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);

  constructor(
    private readonly aiMonitoringDevicesService: AiMonitoringDevicesService,
    private readonly confinedSpaceDevicesService: ConfinedSpaceDevicesService,
    private readonly lockKeyDevicesService: LockKeyDevicesService,
    private readonly scaffoldCouplerDevicesService: ScaffoldCouplerDevicesService,
    private readonly ePermitService: EPermitService,
    private readonly smartMonitoringDevicesService: SmartMonitoringDevicesService,
    private readonly towerCraneDevicesService: TowerCraneDevicesService,
    private readonly mobilePlantDevicesService: MobilePlantDevicesService,
    private readonly digitalTrackingDevicesService: DigitalTrackingDevicesService,
    private readonly vrTrainingSessionsService: VrTrainingSessionsService,
  ) {}

  /**
   * Push devices from SP vendor payload
   * Routes to appropriate service based on category4S
   */
  async pushDevices(devices: PushDeviceDto[]): Promise<void> {
    if (!Array.isArray(devices) || devices.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    // Normalize devices: infer category4S if missing
    const normalizedDevices = devices.map((device) => {
      if (!device.category4S) {
        if (device.epermitProperties) {
          device.category4S = CATEGORY_4S.E_PERMIT;
        } else if (device.plantToolProperties) {
          device.category4S = CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM;
        } else if (device.trainingRecordProperties) {
          device.category4S = CATEGORY_4S.VR_TRAINING;
        } else {
          throw new BadRequestException(
            'category4S is required or one of epermitProperties, plantToolProperties, or trainingRecordProperties must be provided',
          );
        }
      }
      return device;
    });

    // Group devices by category4S
    const devicesByCategory = this.groupDevicesByCategory(normalizedDevices);

    // Process each category
    const promises: Promise<void>[] = [];

    for (const [category, categoryDevices] of Object.entries(devicesByCategory)) {
      switch (category) {
        case CATEGORY_4S.AI_MONITORING:
          promises.push(this.processAiMonitoringDevices(categoryDevices));
          break;
        case CATEGORY_4S.TOWER_CRANE:
          promises.push(this.processTowerCraneDevices(categoryDevices));
          break;
        case CATEGORY_4S.MOBILE_PLANT_OPERATION:
          promises.push(this.processMobilePlantDevices(categoryDevices));
          break;
        case CATEGORY_4S.CONFINED_SPACE:
          promises.push(this.processConfinedSpaceDevices(categoryDevices));
          break;
        case CATEGORY_4S.LOCK_KEY:
          promises.push(this.processLockKeyDevices(categoryDevices));
          break;
        case CATEGORY_4S.SCAFFOLD_COUPLER:
          promises.push(this.processScaffoldCouplerDevices(categoryDevices));
          break;
        case CATEGORY_4S.E_PERMIT:
          promises.push(this.processEPermitDevices(categoryDevices));
          break;
        case CATEGORY_4S.SMART_MONITORING_DEVICE:
          promises.push(this.processSmartMonitoringDevices(categoryDevices));
          break;
        case CATEGORY_4S.MEWP:
          promises.push(this.processMewpDevices(categoryDevices));
          break;
        case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
          promises.push(this.processDigitalizedTrackingDevices(categoryDevices));
          break;
        case CATEGORY_4S.VR_TRAINING:
          promises.push(this.processVrTrainingDevices(categoryDevices));
          break;
        case CATEGORY_4S.OTHERS:
          promises.push(this.processOthersDevices(categoryDevices));
          break;
        default:
          this.logger.warn(`Unsupported category4S: ${category}`);
          throw new BadRequestException(`Unsupported category4S: ${category}`);
      }
    }

    await Promise.all(promises);
  }

  /**
   * Group devices by category4S
   */
  private groupDevicesByCategory(devices: PushDeviceDto[]): Record<string, PushDeviceDto[]> {
    return devices.reduce(
      (acc, device) => {
        const category = device.category4S;
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(device);
        return acc;
      },
      {} as Record<string, PushDeviceDto[]>,
    );
  }

  /**
   * Transform and process AI Monitoring devices
   */
  private async processAiMonitoringDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: PushAiMonitoringDeviceDto[] = devices.map((device) => {
      if (!device.deviceProperties) {
        throw new BadRequestException('deviceProperties is required for ai-monitoring devices');
      }
      if (!device.pushAt) {
        throw new BadRequestException('pushAt is required for ai-monitoring devices');
      }

      return {
        siteId: device.siteId,
        cicSiteId: device.cicSiteId,
        deviceSn: device.deviceProperties.deviceSn,
        deviceName: device.deviceProperties.deviceName,
        machineId: device.machineProperties?.machineId || '',
        machineType: device.machineProperties?.machineType,
        pushTime: device.pushAt,
        metadata: device.additionalProperties
          ? {
              zoneId:
                'zoneId' in device.additionalProperties
                  ? device.additionalProperties.zoneId
                  : undefined,
              coordinateSystem:
                'coordinateSystem' in device.additionalProperties
                  ? device.additionalProperties.coordinateSystem
                  : undefined,
              remark: device.additionalProperties.remark,
              streamUrl: device.additionalProperties.streamUrl,
              locationDesc: device.additionalProperties.locationDesc,
            }
          : undefined,
      };
    });

    await this.aiMonitoringDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process Confined Space devices
   */
  private async processConfinedSpaceDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: ConfinedSpaceUpsertDeviceDto[] = devices.map((device) => {
      const deviceProps = device.deviceProperties as any;
      if (!deviceProps || !deviceProps.spaceName || !deviceProps.locationType) {
        throw new BadRequestException(
          'deviceProperties with spaceName and locationType is required for confined-space devices',
        );
      }
      if (!device.pushAt) {
        throw new BadRequestException('pushAt is required for confined-space devices');
      }

      return {
        siteId: device.siteId,
        cicSiteId: device.cicSiteId,
        deviceSn: deviceProps.deviceSn,
        deviceName: deviceProps.deviceName,
        spaceName: deviceProps.spaceName,
        locationType: deviceProps.locationType as LocationType,
        pushTime: device.pushAt,
        metadata: device.additionalProperties
          ? {
              locationUrl: device.additionalProperties.locationUrl,
              planX: device.additionalProperties.planX,
              planY: device.additionalProperties.planY,
              locationDesc: device.additionalProperties.locationDesc,
            }
          : undefined,
      };
    });

    await this.confinedSpaceDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process Lock Key devices
   */
  private async processLockKeyDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: LockKeyUpsertDeviceDto[] = devices.map((device) => {
      const deviceProps = device.deviceProperties as any;
      if (
        !deviceProps ||
        deviceProps.lockType === undefined ||
        deviceProps.blnState === undefined ||
        deviceProps.locationType === undefined
      ) {
        throw new BadRequestException(
          'deviceProperties with lockType, blnState, and locationType is required for lock-key devices',
        );
      }

      return {
        siteId: device.siteId,
        cicSiteId: device.cicSiteId,
        deviceSn: deviceProps.deviceSn,
        deviceName: deviceProps.deviceName,
        lockType: deviceProps.lockType as LockType,
        blnState: deviceProps.blnState as LockState,
        locationType: deviceProps.locationType as LocationType,
        metadata: device.additionalProperties
          ? {
              locationUrl: device.additionalProperties.locationUrl,
              planX: device.additionalProperties.planX,
              planY: device.additionalProperties.planY,
              locationDesc: device.additionalProperties.locationDesc,
            }
          : undefined,
      };
    });

    await this.lockKeyDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process Scaffold Coupler devices
   */
  private async processScaffoldCouplerDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: PushScaffoldCouplerDeviceDto[] = devices.map((device) => {
      const deviceProps = device.deviceProperties as any;
      if (
        !deviceProps ||
        !deviceProps.deviceSn ||
        !deviceProps.deviceName ||
        !deviceProps.expirationTime ||
        deviceProps.deviceType === undefined ||
        !deviceProps.direction
      ) {
        throw new BadRequestException(
          'deviceProperties with deviceSn, deviceName, expirationTime, deviceType, and direction is required for scaffold-coupler devices',
        );
      }

      return {
        siteId: device.siteId,
        cicSiteId: device.cicSiteId,
        deviceSn: deviceProps.deviceSn,
        deviceName: deviceProps.deviceName,
        deviceType: deviceProps.deviceType,
        direction: deviceProps.direction,
        locationDesc: device.additionalProperties?.locationDesc || deviceProps.locationDesc || '',
      };
    });

    await this.scaffoldCouplerDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process E-Permit devices
   */
  private async processEPermitDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: UpsertEPermitDto[] = devices.map((device) => {
      if (!device.epermitProperties) {
        throw new BadRequestException('epermitProperties is required for e-permit devices');
      }

      return {
        siteId: device.siteId,
        cicSiteId: device.cicSiteId,
        epermitId: device.epermitProperties.epermitId,
        epermitName: device.epermitProperties.epermitName,
        epermitUrl: device.epermitProperties.epermitUrl,
        status: device.epermitProperties.epermitStatus as EPermitStatus,
        expirationTime: device.epermitProperties.expirationTime,
        createTime: device.epermitProperties.createTime,
      };
    });

    await this.ePermitService.upsertEPermits(dtos);
  }

  /**
   * Transform and process Smart Monitoring devices
   */
  private async processSmartMonitoringDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: SmartMonitoringUpsertDeviceDto[] = devices.map((device) => {
      if (!device.deviceProperties) {
        throw new BadRequestException(
          'deviceProperties is required for smart-monitoring-device devices',
        );
      }
      if (!device.worker) {
        throw new BadRequestException('worker is required for smart-monitoring-device devices');
      }
      if (!device.pushAt) {
        throw new BadRequestException('pushAt is required for smart-monitoring-device devices');
      }

      return {
        siteId: device.siteId!,
        cicSiteId: device.cicSiteId,
        deviceSn: device.deviceProperties.deviceSn,
        deviceName: device.deviceProperties.deviceName,
        pushTime: device.pushAt,
        context: {
          workerName: device.worker.workerName,
          phone: device.worker.phone,
          workerId: device.worker.workerId,
        },
        metadata: device.additionalProperties
          ? {
              imageUrl:
                'imageUrl' in device.additionalProperties
                  ? device.additionalProperties.imageUrl
                  : undefined,
              zoneId:
                'zoneId' in device.additionalProperties
                  ? device.additionalProperties.zoneId
                  : undefined,
              coordinateSystem:
                'coordinateSystem' in device.additionalProperties
                  ? device.additionalProperties.coordinateSystem
                  : undefined,
            }
          : undefined,
      };
    });

    await this.smartMonitoringDevicesService.upsertBatch(dtos);
  }

  /**
   * Transform and process Tower Crane devices
   */
  private async processTowerCraneDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: PushTowerCraneDeviceDto[] = devices.map((device) => {
      if (!device.deviceProperties) {
        throw new BadRequestException('deviceProperties is required for tower-crane devices');
      }
      if (!device.pushAt) {
        throw new BadRequestException('pushAt is required for tower-crane devices');
      }

      return {
        siteId: device.siteId!,
        cicSiteId: device.cicSiteId,
        deviceSn: device.deviceProperties.deviceSn,
        deviceName: device.deviceProperties.deviceName,
        machineId: device.machineProperties?.machineId || '',
        machineType: device.machineProperties?.machineType,
        pushTime: device.pushAt,
        metadata: device.additionalProperties
          ? {
              zoneId:
                'zoneId' in device.additionalProperties
                  ? device.additionalProperties.zoneId
                  : undefined,
              coordinateSystem:
                'coordinateSystem' in device.additionalProperties
                  ? device.additionalProperties.coordinateSystem
                  : undefined,
              remark: device.additionalProperties.remark,
              streamUrl: device.additionalProperties.streamUrl,
              locationDesc: device.additionalProperties.locationDesc,
            }
          : undefined,
      };
    });

    await this.towerCraneDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process Mobile Plant devices
   */
  private async processMobilePlantDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: PushMobilePlantDeviceDto[] = devices.map((device) => {
      if (!device.deviceProperties) {
        throw new BadRequestException(
          'deviceProperties is required for mobile-plant-operation devices',
        );
      }
      if (!device.pushAt) {
        throw new BadRequestException('pushAt is required for mobile-plant-operation devices');
      }

      return {
        siteId: device.siteId!,
        cicSiteId: device.cicSiteId,
        deviceSn: device.deviceProperties.deviceSn,
        deviceName: device.deviceProperties.deviceName,
        machineId: device.machineProperties?.machineId || '',
        machineType: device.machineProperties?.machineType,
        pushTime: device.pushAt,
        metadata: device.additionalProperties
          ? {
              zoneId:
                'zoneId' in device.additionalProperties
                  ? device.additionalProperties.zoneId
                  : undefined,
              coordinateSystem:
                'coordinateSystem' in device.additionalProperties
                  ? device.additionalProperties.coordinateSystem
                  : undefined,
              remark: device.additionalProperties.remark,
              streamUrl: device.additionalProperties.streamUrl,
              locationDesc: device.additionalProperties.locationDesc,
            }
          : undefined,
      };
    });

    await this.mobilePlantDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process MEWP devices
   */
  private async processMewpDevices(devices: PushDeviceDto[]): Promise<void> {
    // MEWP devices are similar to simple devices - for now, we'll log and skip
    // as there's no dedicated MEWP device service yet
    this.logger.warn('MEWP device processing not yet implemented');
    // TODO: Implement MEWP device processing when service is available
  }

  /**
   * Transform and process Others devices
   */
  private async processOthersDevices(devices: PushDeviceDto[]): Promise<void> {
    // Others devices - for now, we'll log and skip
    // as there's no dedicated Others device service yet
    this.logger.warn('Others device processing not yet implemented');
    // TODO: Implement Others device processing when service is available
  }

  /**
   * Transform and process Digitalized Tracking System devices
   */
  private async processDigitalizedTrackingDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: UpsertDigitalTrackingDeviceDto[] = devices.map((device) => {
      if (!device.plantToolProperties) {
        throw new BadRequestException(
          'plantToolProperties is required for digitalized-tracking-system devices',
        );
      }

      const props = device.plantToolProperties;

      return {
        siteId: device.siteId,
        cicSiteId: device.cicSiteId,
        deviceSn: props.deviceSn,
        machineId: props.machineId,
        machineType: props.machineType,
        type: props.type as EquipmentType,
        operators: props.operators,
        entryDate: props.entryDate,
        departureDate: props.departureDate,
        status: props.deviceStatus,
        checkStatus: props.checkStatus as InspectionStatus,
        imageUrl: props.imageUrl,
        model: props.model,
        safeLoad: props.safeLoad,
        brand: props.brand,
        voltage: props.voltage as VoltageType,
        manufacturer: props.manufacturer,
        manufacturerDate: props.manufactureDate,
        certificateNumber: props.certificateNumber,
        certificateStartDate: props.certificateStartDate,
        certificateEndDate: props.certificateEndDate,
        certificateStatus: props.certificateStatus as CertificateStatus,
        inspectorId: props.inspectorId,
        inspectorName: props.inspectorName,
        creator: props.creator,
        createTime: props.createTime,
        metadata: device.additionalProperties
          ? {
              qrCode:
                'qrCode' in device.additionalProperties
                  ? device.additionalProperties.qrCode
                  : undefined,
              size:
                'size' in device.additionalProperties
                  ? device.additionalProperties.size
                  : undefined,
              locationDesc: device.additionalProperties.locationDesc,
              operationManual:
                'operationManual' in device.additionalProperties
                  ? device.additionalProperties.operationManual
                  : undefined,
              remark: device.additionalProperties.remark,
            }
          : undefined,
      };
    });

    await this.digitalTrackingDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process VR Training devices
   */
  private async processVrTrainingDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: PushVrTrainingSessionDto[] = devices.map((device) => {
      if (!device.trainingRecordProperties) {
        throw new BadRequestException(
          'trainingRecordProperties is required for vr-training devices',
        );
      }

      const props = device.trainingRecordProperties;

      return {
        siteId: device.siteId,
        cicSiteId: device.cicSiteId,
        trainingId: props.trainingId,
        trainingType: props.trainingType,
        trainingName: props.trainingName,
        processorName: props.disclosingParty,
        processObjs: props.disclosingRecipient.join(','),
      };
    });

    await this.vrTrainingSessionsService.upsertBatch(dtos);
  }

  /**
   * Update a single device from SP vendor payload
   * Validates that device belongs to user's site before updating
   * As per CIC SSSS API Framework 5.1.2 Device-002
   */
  async updateDevice(
    deviceSn: string,
    device: PushDeviceDto,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<void> {
    if (!deviceSn) {
      throw new BadRequestException('deviceSn is required');
    }

    // Ensure deviceSn in body matches path parameter
    if (device.deviceProperties && device.deviceProperties.deviceSn !== deviceSn) {
      throw new BadRequestException('deviceSn in path must match deviceSn in request body');
    }

    // Set deviceSn in device properties if not present
    if (device.deviceProperties) {
      device.deviceProperties.deviceSn = deviceSn;
    }

    // Override siteId/cicSiteId with authenticated user's values
    device.siteId = userSiteId;
    device.cicSiteId = userCicSiteId;

    // Use existing push logic which handles upsert
    return this.pushDevices([device]);
  }

  /**
   * Delete a single device from SP vendor
   * Validates that device belongs to user's site before deleting
   * As per CIC SSSS API Framework 5.1.3 Device-003
   */
  async deleteDevice(
    deviceSn: string,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<void> {
    if (!deviceSn) {
      throw new BadRequestException('deviceSn is required');
    }

    // Find the device across all services with siteId and deviceSn
    const device = await this.findDeviceWithService(deviceSn, userSiteId, userCicSiteId);

    if (!device) {
      throw new NotFoundException(`Device with deviceSn ${deviceSn} not found`);
    }

    // Delete the device from the specific service where it was found
    await device.destroy();

    this.logger.log(`Successfully deleted device ${deviceSn}`);
  }

  /**
   * Find device across all services and return the device model directly
   */
  private async findDeviceWithService(
    deviceSn: string,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<Model | null> {
    // Try AI Monitoring
    try {
      const device = await this.aiMonitoringDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in AI Monitoring: ${error.message}`);
    }

    // Try Confined Space
    try {
      const device = await this.confinedSpaceDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Confined Space: ${error.message}`);
    }

    // Try Lock Key
    try {
      const device = await this.lockKeyDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Lock Key: ${error.message}`);
    }

    // Try Scaffold Coupler
    try {
      const devices = await this.scaffoldCouplerDevicesService.findManyByDeviceSn([deviceSn]);
      const device = devices[0];
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Scaffold Coupler: ${error.message}`);
    }

    // Try Smart Monitoring
    try {
      const device = await this.smartMonitoringDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Smart Monitoring: ${error.message}`);
    }

    // Try Tower Crane
    try {
      const device = await this.towerCraneDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Tower Crane: ${error.message}`);
    }

    // Try Mobile Plant
    try {
      const device = await this.mobilePlantDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Mobile Plant: ${error.message}`);
    }

    // Try Digital Tracking
    try {
      const device = await this.digitalTrackingDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId || device.cicSiteId === userCicSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Digital Tracking: ${error.message}`);
    }

    return null;
  }
}
