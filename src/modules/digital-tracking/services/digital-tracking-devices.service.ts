import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { DigitalTrackingDevice } from 'src/database/models/digital-tracking-device.model';
import { OrganizationsService } from 'src/modules/organizations/organizations.service';
import { UpsertDigitalTrackingDeviceDto } from 'src/modules/digital-tracking/dto/upsert.digital-tracking-device.param.dto';

/**
 * Service for managing Digital Tracking System device data
 * 21.1SW-DTS-001 Push devices data
 */
@Injectable()
export class DigitalTrackingDevicesService {
  constructor(
    @InjectModel(DigitalTrackingDevice)
    private readonly deviceModel: typeof DigitalTrackingDevice,
    private readonly organizationsService: OrganizationsService,
  ) {}

  /**
   * Batch upsert Digital Tracking System devices using bulkInsert for better performance.
   * Uses batch resolveOrganizationIds to minimize database queries.
   */
  async upsertDevices(dtos: UpsertDigitalTrackingDeviceDto[]): Promise<void> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedOrgs = await this.organizationsService.batchResolveOrganizationIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedDtos = dtos.map((dto, index) => {
      return {
        siteId: resolvedOrgs[index].siteId,
        cicSiteId: resolvedOrgs[index].cicSiteId,
        deviceSn: dto.deviceSn,
        machineId: dto.machineId,
        machineType: dto.machineType ?? null,
        type: dto.type,
        operators: dto.operators,
        entryDate: new Date(dto.entryDate),
        departureDate: new Date(dto.departureDate),
        status: dto.status,
        checkStatus: dto.checkStatus,
        imageUrl: dto.imageUrl,
        model: dto.model,
        safeLoad: dto.safeLoad,
        brand: dto.brand,
        voltage: dto.voltage,
        manufacturer: dto.manufacturer,
        manufacturerDate: new Date(dto.manufacturerDate),
        certificateNumber: dto.certificateNumber,
        certificateStartDate: new Date(dto.certificateStartDate),
        certificateEndDate: new Date(dto.certificateEndDate),
        certificateStatus: dto.certificateStatus,
        inspectorId: dto.inspectorId,
        inspectorName: dto.inspectorName,
        creator: dto.creator,
        createTime: new Date(dto.createTime),
        metadata: dto.metadata,
      };
    });

    await this.deviceModel.bulkCreate(resolvedDtos, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'machineId',
        'machineType',
        'type',
        'operators',
        'entryDate',
        'departureDate',
        'status',
        'checkStatus',
        'imageUrl',
        'model',
        'safeLoad',
        'brand',
        'voltage',
        'manufacturer',
        'manufacturerDate',
        'certificateNumber',
        'certificateStartDate',
        'certificateEndDate',
        'certificateStatus',
        'inspectorId',
        'inspectorName',
        'creator',
        'createTime',
        'metadata',
      ],
    });
  }

  /**
   * Delete a Digital Tracking System device by its deviceSn.
   * 21.2SW-DTS-002 Delete device data
   */
  async deleteDeviceBySn(deviceSn: string, cicSiteId: number): Promise<void> {
    if (!deviceSn) {
      throw new BadRequestException('deviceSn is required');
    }
    const result = await this.deviceModel.destroy({
      where: { deviceSn, cicSiteId },
    });
    if (result === 0) {
      throw new NotFoundException('Device not found');
    }
  }
}
