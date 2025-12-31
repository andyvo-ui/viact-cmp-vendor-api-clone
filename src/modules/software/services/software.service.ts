import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import {
  CATEGORY_4S_SOFTWARE,
  Category4SSoftwareType,
} from 'src/common/constants/category4s.constant';
import { AddSoftwareItemDto, UpdateSoftwareDto } from '../dto';
import { EPermitService } from '../../e-permit/services/e-permit.service';
import { DigitalTrackingDevicesService } from '../../digital-tracking/services/digital-tracking-devices.service';
import { VrTrainingSessionsService } from '../../vr-training/services/vr-training-sessions.service';
import { UpsertEPermitDto } from '../../e-permit/dto/upsert-e-permit.dto';
import { UpsertDigitalTrackingDeviceDto } from '../../digital-tracking/dto/upsert.digital-tracking-device.param.dto';
import { PushVrTrainingSessionDto } from '../../vr-training/dto/push.vr-training-session.dto';
import { EPermitStatus } from '../../e-permit/enums/e-permit-status.enum';
import { EquipmentType } from '../../digital-tracking/enums/equipment-type.enum';
import { InspectionStatus } from '../../digital-tracking/enums/inspection-status.enum';
import { VoltageType } from '../../digital-tracking/enums/voltage.enum';
import { CertificateStatus } from '../../digital-tracking/enums/certificate-status.enum';
import { SitesService } from '../../sites/sites.service';

/**
 * Service for handling unified software data push from SP vendor
 * Routes requests to appropriate module services based on category4S
 */
@Injectable()
export class SoftwareService {
  private readonly logger = new Logger(SoftwareService.name);

  constructor(
    private readonly ePermitService: EPermitService,
    private readonly digitalTrackingDevicesService: DigitalTrackingDevicesService,
    private readonly vrTrainingSessionsService: VrTrainingSessionsService,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Add software data
   * API 5.2.1 Software-001 Add software related data
   */
  async addSoftwareData(
    category4S: Category4SSoftwareType,
    items: AddSoftwareItemDto[],
  ): Promise<void> {
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of software items');
    }

    this.logger.log(`Adding ${items.length} software item(s) for category: ${category4S}`);

    switch (category4S) {
      case CATEGORY_4S_SOFTWARE.E_PERMIT:
        await this.addEPermitData(items);
        break;
      case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
        await this.addDigitalTrackingData(items);
        break;
      case CATEGORY_4S_SOFTWARE.VR_TRAINING:
        await this.addVrTrainingData(items);
        break;
      default:
        throw new BadRequestException(`Unsupported category4S: ${category4S}`);
    }

    this.logger.log(
      `Successfully added ${items.length} software item(s) for category: ${category4S}`,
    );
  }

  /**
   * Update software data
   * API 5.2.2 Software-002 Update software related data
   */
  async updateSoftwareData(
    category4S: Category4SSoftwareType,
    id: string,
    updateDto: UpdateSoftwareDto,
  ): Promise<void> {
    this.logger.log(`Updating software item ${id} for category: ${category4S}`);

    switch (category4S) {
      case CATEGORY_4S_SOFTWARE.E_PERMIT:
        await this.updateEPermitData(id, updateDto);
        break;
      case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
        await this.updateDigitalTrackingData(id, updateDto);
        break;
      case CATEGORY_4S_SOFTWARE.VR_TRAINING:
        await this.updateVrTrainingData(id, updateDto);
        break;
      default:
        throw new BadRequestException(`Unsupported category4S: ${category4S}`);
    }

    this.logger.log(`Successfully updated software item ${id} for category: ${category4S}`);
  }

  /**
   * Delete software data
   * API 5.2.3 Software-003 Delete software related data
   */
  async deleteSoftwareData(
    category4S: Category4SSoftwareType,
    id: string,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<void> {
    this.logger.log(`Deleting software item ${id} for category: ${category4S}`);

    switch (category4S) {
      case CATEGORY_4S_SOFTWARE.E_PERMIT:
        await this.deleteEPermitData(id, userSiteId, userCicSiteId);
        break;
      case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
        await this.deleteDigitalTrackingData(id, userSiteId, userCicSiteId);
        break;
      case CATEGORY_4S_SOFTWARE.VR_TRAINING:
        await this.deleteVrTrainingData(id, userSiteId, userCicSiteId);
        break;
      default:
        throw new BadRequestException(`Unsupported category4S: ${category4S}`);
    }

    this.logger.log(`Successfully deleted software item ${id} for category: ${category4S}`);
  }

  /**
   * Add E-Permit data
   */
  private async addEPermitData(items: AddSoftwareItemDto[]): Promise<void> {
    const dtos: UpsertEPermitDto[] = items.map((item) => {
      if (!item.epermitProperties) {
        throw new BadRequestException('epermitProperties is required for e-permit category');
      }

      return item.epermitProperties.toEPermitDto(item.siteId, item.cicSiteId);
    });

    await this.ePermitService.upsertEPermits(dtos);
  }

  /**
   * Update E-Permit data
   */
  private async updateEPermitData(epermitId: string, updateDto: UpdateSoftwareDto): Promise<void> {
    if (!updateDto.epermitProperties) {
      throw new BadRequestException('epermitProperties is required for e-permit category');
    }

    const dto: UpsertEPermitDto = {
      siteId: updateDto.siteId,
      cicSiteId: updateDto.cicSiteId,
      epermitId,
      epermitName: updateDto.epermitProperties.epermitName,
      epermitUrl: updateDto.epermitProperties.epermitUrl,
      status: updateDto.epermitProperties.epermitStatus as EPermitStatus,
      expirationTime: updateDto.epermitProperties.expirationTime,
      createTime: updateDto.epermitProperties.createTime,
    };

    await this.ePermitService.upsertEPermits([dto]);
  }

  /**
   * Delete E-Permit data
   */
  private async deleteEPermitData(
    epermitId: string,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<void> {
    await this.ePermitService.deleteEPermits([epermitId], userSiteId, userCicSiteId);
  }

  /**
   * Add Digital Tracking data
   */
  private async addDigitalTrackingData(items: AddSoftwareItemDto[]): Promise<void> {
    const dtos: UpsertDigitalTrackingDeviceDto[] = items.map((item) => {
      if (!item.plantToolProperties) {
        throw new BadRequestException(
          'plantToolProperties is required for digitalised-tracking-system category',
        );
      }

      return item.plantToolProperties.toDigitalTrackingDto(item.siteId, item.cicSiteId);
    });

    await this.digitalTrackingDevicesService.upsertDevices(dtos);
  }

  /**
   * Update Digital Tracking data
   */
  private async updateDigitalTrackingData(
    deviceSn: string,
    updateDto: UpdateSoftwareDto,
  ): Promise<void> {
    if (!updateDto.plantToolProperties) {
      throw new BadRequestException(
        'plantToolProperties is required for digitalised-tracking-system category',
      );
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds([
      {
        siteId: updateDto.siteId,
        cicSiteId: updateDto.cicSiteId,
      },
    ]);

    const dto: UpsertDigitalTrackingDeviceDto = {
      siteId: resolvedSites[0].siteId,
      cicSiteId: resolvedSites[0].cicSiteId,
      deviceSn,
      machineId: updateDto.plantToolProperties.machineId || '',
      machineType: updateDto.plantToolProperties.machineType,
      type: updateDto.plantToolProperties.type as EquipmentType,
      operators: updateDto.plantToolProperties.operators || '',
      entryDate: updateDto.plantToolProperties.entryDate || new Date().toISOString(),
      departureDate: updateDto.plantToolProperties.departureDate || new Date().toISOString(),
      status: updateDto.plantToolProperties.deviceStatus ?? 1,
      checkStatus: updateDto.plantToolProperties.checkStatus as InspectionStatus,
      imageUrl: updateDto.plantToolProperties.imageUrl || '',
      model: updateDto.plantToolProperties.model || '',
      safeLoad: updateDto.plantToolProperties.safeLoad || '',
      brand: updateDto.plantToolProperties.brand || '',
      voltage: updateDto.plantToolProperties.voltage as VoltageType,
      manufacturer: updateDto.plantToolProperties.manufacturer || '',
      manufacturerDate: new Date().toISOString(),
      certificateNumber: '',
      certificateStartDate: new Date().toISOString(),
      certificateEndDate: new Date().toISOString(),
      certificateStatus: 0 as CertificateStatus,
      inspectorId: 0,
      inspectorName: '',
      creator: '',
      createTime: new Date().toISOString(),
    };

    await this.digitalTrackingDevicesService.upsertDevices([dto]);
  }

  /**
   * Delete Digital Tracking data
   */
  private async deleteDigitalTrackingData(
    deviceSn: string,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<void> {
    await this.digitalTrackingDevicesService.deleteDeviceBySn(deviceSn, userSiteId, userCicSiteId);
  }

  /**
   * Add VR Training data
   */
  private async addVrTrainingData(items: AddSoftwareItemDto[]): Promise<void> {
    const dtos: PushVrTrainingSessionDto[] = items.map((item) => {
      if (!item.trainingRecordProperties) {
        throw new BadRequestException(
          'trainingRecordProperties is required for vr-training category',
        );
      }

      return item.trainingRecordProperties.toVrTrainingDto(item.siteId, item.cicSiteId);
    });

    await this.vrTrainingSessionsService.upsertBatch(dtos);
  }

  /**
   * Update VR Training data
   */
  private async updateVrTrainingData(
    trainingId: string,
    updateDto: UpdateSoftwareDto,
  ): Promise<void> {
    if (!updateDto.trainingRecordProperties) {
      throw new BadRequestException(
        'trainingRecordProperties is required for vr-training category',
      );
    }

    const dto: PushVrTrainingSessionDto = {
      siteId: updateDto.siteId,
      cicSiteId: updateDto.cicSiteId,
      trainingId,
      trainingType: updateDto.trainingRecordProperties.trainingType ?? 1,
      trainingName: updateDto.trainingRecordProperties.trainingName || '',
      processorName: updateDto.trainingRecordProperties.disclosingParty || '',
      processObjs: updateDto.trainingRecordProperties.disclosingRecipient?.join(',') || '',
    };

    await this.vrTrainingSessionsService.upsertBatch([dto]);
  }

  /**
   * Delete VR Training data
   */
  private async deleteVrTrainingData(
    trainingId: string,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<void> {
    throw new BadRequestException(
      'Delete operation for vr-training requires cicSiteId. Use the specific endpoint instead.',
    );
    await this.vrTrainingSessionsService.deleteByTrainingIds(
      [trainingId],
      userSiteId,
      userCicSiteId,
    );
  }
}
