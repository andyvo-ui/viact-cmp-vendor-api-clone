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
import {
  PlantToolPropertiesDto,
  EPermitPropertiesDto,
  VrTrainingPropertiesDto,
} from '../dto/add-software.dto';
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
    // Map items to AddSoftwareItemDto instances
    items = items.map((item) => new AddSoftwareItemDto(item));

    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of software items');
    }

    this.logger.log(`Adding ${items.length} software item(s) for category: ${category4S}`);

    switch (category4S) {
      case CATEGORY_4S_SOFTWARE.E_PERMIT:
        await this.upsertEPermitData(items);
        break;
      case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
        await this.upsertDigitalTrackingData(items);
        break;
      case CATEGORY_4S_SOFTWARE.VR_TRAINING:
        await this.upsertVrTrainingData(items);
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
        await this.upsertEPermitData([
          new AddSoftwareItemDto({
            siteId: updateDto.siteId,
            cicSiteId: updateDto.cicSiteId,
            epermitProperties: new EPermitPropertiesDto({
              ...updateDto.epermitProperties,
              epermitId: id,
            }),
          }),
        ]);
        break;
      case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
        await this.upsertDigitalTrackingData([
          new AddSoftwareItemDto({
            siteId: updateDto.siteId,
            cicSiteId: updateDto.cicSiteId,
            plantToolProperties: new PlantToolPropertiesDto({
              ...updateDto.plantToolProperties,
              deviceSn: id,
            }),
          }),
        ]);
        break;
      case CATEGORY_4S_SOFTWARE.VR_TRAINING:
        await this.upsertVrTrainingData([
          new AddSoftwareItemDto({
            siteId: updateDto.siteId,
            cicSiteId: updateDto.cicSiteId,
            trainingRecordProperties: new VrTrainingPropertiesDto({
              ...updateDto.trainingRecordProperties,
              trainingId: id,
            }),
          }),
        ]);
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
  private async upsertEPermitData(items: AddSoftwareItemDto[]): Promise<void> {
    const dtos: UpsertEPermitDto[] = items.map((item) => {
      if (!item.epermitProperties) {
        throw new BadRequestException('epermitProperties is required for e-permit category');
      }

      return item.toEPermitDto();
    });

    await this.ePermitService.upsertEPermits(dtos);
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
   * Upsert Digital Tracking data
   */
  private async upsertDigitalTrackingData(items: AddSoftwareItemDto[]): Promise<void> {
    const dtos: UpsertDigitalTrackingDeviceDto[] = items.map((item) => {
      if (!item.plantToolProperties) {
        throw new BadRequestException(
          'plantToolProperties is required for digitalised-tracking-system category',
        );
      }

      return item.toDigitalTrackingDto();
    });

    await this.digitalTrackingDevicesService.upsertDevices(dtos);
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
   * Upsert VR Training data
   */
  private async upsertVrTrainingData(items: AddSoftwareItemDto[]): Promise<void> {
    const dtos: PushVrTrainingSessionDto[] = items.map((item) => {
      if (!item.trainingRecordProperties) {
        throw new BadRequestException(
          'trainingRecordProperties is required for vr-training category',
        );
      }
      return item.toVrTrainingDto();
    });

    await this.vrTrainingSessionsService.upsertBatch(dtos);
  }

  /**
   * Delete VR Training data
   */
  private async deleteVrTrainingData(
    trainingId: string,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<void> {
    await this.vrTrainingSessionsService.deleteByTrainingIds(
      [trainingId],
      userSiteId,
      userCicSiteId,
    );
  }
}
