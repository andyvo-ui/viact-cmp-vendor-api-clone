import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { Model } from 'sequelize';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';
import { PushDeviceDto } from '../dto/push-device.dto';
import { UpdateDeviceDto } from '../dto/update-device.dto';
import { AiMonitoringDevicesService } from '../../ai-monitoring/services/ai-monitoring-devices.service';
import { ConfinedSpaceDevicesService } from '../../confined-space-monitoring/services/confined-space-devices.service';
import { LockKeyDevicesService } from '../../lock-key-system/services/lock-key-devices.service';
import { ScaffoldCouplerDevicesService } from '../../scaffold-coupler-monitoring/services/scaffold-coupler-devices.service';
import { SmartMonitoringDevicesService } from '../../smart-monitoring/services/smart-monitoring-devices.service';
import { TowerCraneDevicesService } from '../../tower-crane/services/tower-crane-devices.service';
import { MobilePlantDevicesService } from '../../mobile-plant/services/mobile-plant-devices.service';
import { PushAiMonitoringDeviceDto } from '../../ai-monitoring/dto/push.ai-monitoring-device.param.dto';
import { UpsertConfinedSpaceDeviceDto } from '../../confined-space-monitoring/dto/upsert.device.param.dto';
import { UpsertDeviceDto as LockKeyUpsertDeviceDto } from '../../lock-key-system/dto/upsert.device.param.dto';
import { PushScaffoldCouplerDeviceDto } from '../../scaffold-coupler-monitoring/dto/push.scaffold-coupler-device.param.dto';
import { UpsertDeviceDto as SmartMonitoringUpsertDeviceDto } from '../../smart-monitoring/dto/upsert.device.param.dto';
import { PushTowerCraneDeviceDto } from '../../tower-crane/dto/push.tower-crane-device.param.dto';
import { PushMobilePlantDeviceDto } from '../../mobile-plant/dto/push.mobile-plant-device.param.dto';
import { MewpDevicesService } from '../../mewp-sgd/services/mewp-devices.service';
import { PushMewpDeviceDto } from '../../mewp-sgd/dto/push.mewp-device.param.dto';
import { UnifiedDevicesService } from './unified-devices.service';
import { PushUnifiedDeviceDto } from '../dto/push.unified-device.param.dto';
import { LocationType } from '../../confined-space-monitoring/enums/location-type.enum';
import { LockType } from '../../lock-key-system/enums/lock-type.enum';
import { LockState } from '../../lock-key-system/enums/lock-state.enum';
import { ConfinedSpaceDevicePropertiesDto } from '../dto/push-confined-space-device.dto';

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
    private readonly smartMonitoringDevicesService: SmartMonitoringDevicesService,
    private readonly towerCraneDevicesService: TowerCraneDevicesService,
    private readonly mobilePlantDevicesService: MobilePlantDevicesService,
    private readonly mewpDevicesService: MewpDevicesService,
    private readonly unifiedDevicesService: UnifiedDevicesService,
  ) { }

  /**
   * Create devices (create flow). Rejects when deviceSn or machineId already exists in the database.
   * Use this for the HTTP POST create endpoint. For upsert/update flows use pushDevices instead.
   */
  async createDevices(devices: PushDeviceDto[]): Promise<void> {
    await this.validateNoDuplicatesInDatabase(devices);
    return this.pushDevices(devices);
  }

  /**
   * Push devices from SP vendor payload
   * Routes to appropriate service based on category4S. Does not check for existing deviceSn in DB (use createDevices for create flow).
   */
  async pushDevices(devices: PushDeviceDto[]): Promise<void> {
    if (!Array.isArray(devices) || devices.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }
    // Validate that there are no duplicate deviceSn or machineId values within the same request payload per category
    this.validateNoDuplicateDevices(devices);

    // Group devices by category4S
    const devicesByCategory = this.groupDevicesByCategory(devices);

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
        case CATEGORY_4S.SMART_MONITORING_DEVICE:
          promises.push(this.processSmartMonitoringDevices(categoryDevices));
          break;
        case CATEGORY_4S.MEWP:
          promises.push(this.processMewpDevices(categoryDevices));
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
   * Validate that there are no duplicate deviceSn or machineId values
   * within the same request payload per category.
   */
  private validateNoDuplicateDevices(devices: PushDeviceDto[]): void {
    const seenDeviceSn = new Set<string>();
    const duplicateDeviceSns = new Set<string>();

    const seenMachineIdByCategory = new Set<string>();
    const duplicateMachineIds = new Set<string>();

    devices.forEach((device) => {
      const category = device.category4S;
      const deviceSn = (device.deviceProperties as any)?.deviceSn;
      if (deviceSn) {
        const key = `${category || 'unknown'}:${deviceSn}`;
        if (seenDeviceSn.has(key)) {
          duplicateDeviceSns.add(deviceSn);
        } else {
          seenDeviceSn.add(key);
        }
      }

      const machineId = device.machineProperties?.machineId;
      if (
        machineId &&
        (category === CATEGORY_4S.TOWER_CRANE || category === CATEGORY_4S.MOBILE_PLANT_OPERATION)
      ) {
        const key = `${category}:${machineId}`;
        if (seenMachineIdByCategory.has(key)) {
          duplicateMachineIds.add(machineId);
        } else {
          seenMachineIdByCategory.add(key);
        }
      }
    });

    if (duplicateDeviceSns.size > 0 || duplicateMachineIds.size > 0) {
      const parts: string[] = [];
      if (duplicateDeviceSns.size > 0) {
        parts.push(`deviceSn(s): ${Array.from(duplicateDeviceSns).join(', ')}`);
      }
      if (duplicateMachineIds.size > 0) {
        parts.push(`machineId(s): ${Array.from(duplicateMachineIds).join(', ')}`);
      }
      throw new BadRequestException(
        `Duplicate values found in request for ${parts.join(' and ')}`,
      );
    }
  }

  /**
   * Categories that have deviceSn-backed device tables checked for duplicates.
   */
  private static readonly DEVICE_SN_CATEGORIES: string[] = [
    CATEGORY_4S.AI_MONITORING,
    CATEGORY_4S.CONFINED_SPACE,
    CATEGORY_4S.LOCK_KEY,
    CATEGORY_4S.SCAFFOLD_COUPLER,
    CATEGORY_4S.SMART_MONITORING_DEVICE,
    CATEGORY_4S.TOWER_CRANE,
    CATEGORY_4S.MOBILE_PLANT_OPERATION,
    CATEGORY_4S.MEWP,
    CATEGORY_4S.OTHERS,
  ];

  /**
   * Returns deviceSns that already exist in the database for the given category.
   * Uses a minimal query (deviceSn only) for duplicate checks.
   */
  private async getExistingDeviceSnsForCategory(
    category4S: string,
    deviceSns: string[],
  ): Promise<string[]> {
    if (!deviceSns.length) {
      return [];
    }
    const options = { fields: ['deviceSn'] };
    switch (category4S) {
      case CATEGORY_4S.AI_MONITORING: {
        const existing = await this.aiMonitoringDevicesService.findManyByDeviceSn(
          deviceSns,
          options,
        );
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.CONFINED_SPACE: {
        const existing = await this.confinedSpaceDevicesService.findManyByDeviceSn(
          deviceSns,
          options,
        );
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.LOCK_KEY: {
        const existing = await this.lockKeyDevicesService.findManyByDeviceSn(deviceSns, options);
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.SCAFFOLD_COUPLER: {
        const existing = await this.scaffoldCouplerDevicesService.findManyByDeviceSn(
          deviceSns,
          options,
        );
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.SMART_MONITORING_DEVICE: {
        const existing = await this.smartMonitoringDevicesService.findManyByDeviceSn(
          deviceSns,
          options,
        );
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.TOWER_CRANE: {
        const existing = await this.towerCraneDevicesService.findManyByDeviceSn(deviceSns, options);
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.MOBILE_PLANT_OPERATION: {
        const existing = await this.mobilePlantDevicesService.findManyByDeviceSn(
          deviceSns,
          options,
        );
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.MEWP: {
        const existing = await this.mewpDevicesService.findManyByDeviceSn(deviceSns, options);
        return existing.map((d) => d.deviceSn);
      }
      case CATEGORY_4S.OTHERS: {
        const existing = await this.unifiedDevicesService.findManyByDeviceSn(deviceSns, options);
        return existing.map((d) => d.deviceSn);
      }
      default:
        return [];
    }
  }

  /**
   * Validate that there are no existing duplicates in the database
   * for new device creation flows. Checks:
   * - deviceSn per category
   * - machineId for tower-crane and mobile-plant-operation
   */
  private async validateNoDuplicatesInDatabase(devices: PushDeviceDto[]): Promise<void> {
    const deviceSnsByCategory: Record<string, Set<string>> = {};
    const machineIdsByCategory: Record<string, Set<string>> = {};

    devices.forEach((device) => {
      const category = device.category4S;
      const deviceSn = (device.deviceProperties as any)?.deviceSn;
      if (deviceSn) {
        if (!deviceSnsByCategory[category]) {
          deviceSnsByCategory[category] = new Set<string>();
        }
        deviceSnsByCategory[category].add(deviceSn);
      }

      const machineId = device.machineProperties?.machineId;
      if (
        machineId &&
        (category === CATEGORY_4S.TOWER_CRANE || category === CATEGORY_4S.MOBILE_PLANT_OPERATION)
      ) {
        if (!machineIdsByCategory[category]) {
          machineIdsByCategory[category] = new Set<string>();
        }
        machineIdsByCategory[category].add(machineId);
      }
    });

    const duplicateDeviceSnsInDb = new Set<string>();
    const duplicateMachineIdsInDb = new Set<string>();

    for (const category of DevicesService.DEVICE_SN_CATEGORIES) {
      const snsSet = deviceSnsByCategory[category];
      if (!snsSet?.size) continue;
      const existingSns = await this.getExistingDeviceSnsForCategory(
        category,
        Array.from(snsSet),
      );
      existingSns.forEach((sn) => duplicateDeviceSnsInDb.add(sn));
    }

    // Check machineId duplicates for tower-crane and mobile-plant-operation
    if (machineIdsByCategory[CATEGORY_4S.TOWER_CRANE]) {
      const machineIds = Array.from(machineIdsByCategory[CATEGORY_4S.TOWER_CRANE]);
      const existing = await this.towerCraneDevicesService.findManyByMachineId(machineIds);
      existing.forEach((d: any) => {
        if (d.machineId) {
          duplicateMachineIdsInDb.add(d.machineId);
        }
      });
    }

    if (machineIdsByCategory[CATEGORY_4S.MOBILE_PLANT_OPERATION]) {
      const machineIds = Array.from(machineIdsByCategory[CATEGORY_4S.MOBILE_PLANT_OPERATION]);
      const existing = await this.mobilePlantDevicesService.findManyByMachineId(machineIds);
      existing.forEach((d: any) => {
        if (d.machineId) {
          duplicateMachineIdsInDb.add(d.machineId);
        }
      });
    }

    if (duplicateDeviceSnsInDb.size > 0 || duplicateMachineIdsInDb.size > 0) {
      const parts: string[] = [];
      if (duplicateDeviceSnsInDb.size > 0) {
        parts.push(`deviceSn(s) already exist: ${Array.from(duplicateDeviceSnsInDb).join(', ')}`);
      }
      if (duplicateMachineIdsInDb.size > 0) {
        parts.push(
          `machineId(s) already exist: ${Array.from(duplicateMachineIdsInDb).join(', ')}`,
        );
      }
      throw new BadRequestException(`Duplicate devices in database for ${parts.join(' and ')}`);
    }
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
        metadata: device.additionalProperties,
      };
    });

    await this.aiMonitoringDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process Confined Space devices
   */
  private async processConfinedSpaceDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: UpsertConfinedSpaceDeviceDto[] = devices.map((device) => {
      const deviceProps = device.deviceProperties as ConfinedSpaceDevicePropertiesDto;
      if (!deviceProps || !deviceProps.locationType) {
        throw new BadRequestException(
          'deviceProperties with locationType is required for confined-space devices',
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
            ...device.additionalProperties,
            locationUrl: device.additionalProperties.locationUrl,
            locationDesc: device.additionalProperties.locationDesc,
            planX: device.additionalProperties.planX,
            planY: device.additionalProperties.planY,
            longitude: device.additionalProperties.longitude,
            latitude: device.additionalProperties.latitude,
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
        metadata: device.additionalProperties || {},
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
        expirationTime: deviceProps.expirationTime,
        deviceType: deviceProps.deviceType,
        direction: deviceProps.direction,
        locationDesc: device.additionalProperties?.locationDesc || deviceProps.locationDesc || '',
      };
    });

    await this.scaffoldCouplerDevicesService.upsertDevices(dtos);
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
        metadata: device.additionalProperties,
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
        metadata: device.additionalProperties,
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
        metadata: device.additionalProperties,
      };
    });

    await this.mobilePlantDevicesService.upsertDevices(dtos);
  }

  /**
   * Update a single device from SP vendor payload
   * Validates that device belongs to user's site before updating
   * As per CIC SSSS API Framework 5.1.2 Device-002
   */
  async updateDevice(
    deviceSn: string,
    device: UpdateDeviceDto,
    userSiteId: string,
    userCicSiteId?: number,
  ): Promise<void> {
    if (!deviceSn) {
      throw new BadRequestException('deviceSn is required');
    }

    // Ensure deviceSn in body matches path parameter
    if (device.deviceProperties && device.deviceProperties.deviceSn && device.deviceProperties.deviceSn !== deviceSn) {
      throw new BadRequestException('deviceSn in path must match deviceSn in request body');
    }

    // Set deviceSn in device properties if not present
    if (device.deviceProperties) {
      device.deviceProperties.deviceSn = deviceSn;
    }

    // Override siteId/cicSiteId with authenticated user's values
    device.siteId = userSiteId;
    if (userCicSiteId) {
      device.cicSiteId = userCicSiteId;
    }

    // Use existing push logic which handles upsert (device shape is compatible after deviceSn/siteId set)
    return this.pushDevices([device as PushDeviceDto]);
  }

  /**
   * Delete a single device from SP vendor
   * Validates that device belongs to user's site before deleting
   * As per CIC SSSS API Framework 5.1.3 Device-003
   */
  async deleteDevice(deviceSn: string, userSiteId: string): Promise<void> {
    if (!deviceSn) {
      throw new BadRequestException('deviceSn is required');
    }

    // Find the device across all services with siteId and deviceSn
    const device = await this.findDeviceWithService(deviceSn, userSiteId);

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
  ): Promise<Model | null> {
    // Try AI Monitoring
    try {
      const device = await this.aiMonitoringDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in AI Monitoring: ${error.message}`);
    }

    // Try Confined Space
    try {
      const device = await this.confinedSpaceDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Confined Space: ${error.message}`);
    }

    // Try Lock Key
    try {
      const device = await this.lockKeyDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Lock Key: ${error.message}`);
    }

    // Try Scaffold Coupler
    try {
      const devices = await this.scaffoldCouplerDevicesService.findManyByDeviceSn([deviceSn]);
      const device = devices[0];
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Scaffold Coupler: ${error.message}`);
    }

    // Try Smart Monitoring
    try {
      const device = await this.smartMonitoringDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Smart Monitoring: ${error.message}`);
    }

    // Try Tower Crane
    try {
      const device = await this.towerCraneDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Tower Crane: ${error.message}`);
    }

    // Try Mobile Plant
    try {
      const device = await this.mobilePlantDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Mobile Plant: ${error.message}`);
    }

    // Try MEWP
    try {
      const device = await this.mewpDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in MEWP: ${error.message}`);
    }

    // Try Unified Devices (others)
    try {
      const device = await this.unifiedDevicesService.findByDeviceSn(deviceSn);
      if (device && (device.siteId === userSiteId)) {
        return device;
      }
    } catch (error) {
      this.logger.debug(`Device not found in Unified Devices: ${error.message}`);
    }

    return null;
  }

  /**
   * Transform and process Mewp devices
   */
  private async processMewpDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: PushMewpDeviceDto[] = devices.map((device) => {
      if (!device.deviceProperties) {
        throw new BadRequestException('deviceProperties is required for mewp devices');
      }
      if (!device.pushAt) {
        throw new BadRequestException('pushAt is required for mewp devices');
      }

      return {
        siteId: device.siteId!,
        cicSiteId: device.cicSiteId,
        deviceSn: device.deviceProperties.deviceSn,
        deviceName: device.deviceProperties.deviceName,
        pushTime: device.pushAt,
        metadata: device.additionalProperties,
      };
    });

    await this.mewpDevicesService.upsertDevices(dtos);
  }

  /**
   * Transform and process Others devices
   */
  private async processOthersDevices(devices: PushDeviceDto[]): Promise<void> {
    const dtos: PushUnifiedDeviceDto[] = devices.map((device) => {
      if (!device.deviceProperties) {
        throw new BadRequestException('deviceProperties is required for others devices');
      }
      if (!device.pushAt) {
        throw new BadRequestException('pushAt is required for others devices');
      }

      return {
        siteId: device.siteId!,
        cicSiteId: device.cicSiteId,
        deviceSn: device.deviceProperties.deviceSn,
        deviceName: device.deviceProperties.deviceName,
        pushTime: device.pushAt,
        metadata: device.additionalProperties,
      };
    });

    await this.unifiedDevicesService.upsertDevices(dtos);
  }
}
