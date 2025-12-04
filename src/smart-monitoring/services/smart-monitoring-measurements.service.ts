import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDeviceMeasurement } from '../../database/models/smart-monitoring-device-measurement.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { SmartMonitoringDevicesService } from './smart-monitoring-devices.service';
import { PushMeasurementDto } from '../dto/push-measurement.dto';
import { PushMeasurementsBatchDto } from '../dto/push-measurements-batch.dto';

/**
 * Service for managing Smart Monitoring Device Measurement data
 * CIC 14.2HW-SW-002 Push measurements data
 */
@Injectable()
export class SmartMonitoringMeasurementsService {
	constructor(
		@InjectModel(SmartMonitoringDeviceMeasurement)
		private measurementModel: typeof SmartMonitoringDeviceMeasurement,
		private organizationsService: OrganizationsService,
		private smartMonitoringDevicesService: SmartMonitoringDevicesService,
	) { }

	/**
	 * Normalize dataType to capitalized format (String, Number, Integer)
	 */
	private normalizeDataType(dataType: string): string {
		const normalized = dataType.toLowerCase();
		if (normalized === 'string') return 'String';
		if (normalized === 'number') return 'Number';
		if (normalized === 'integer') return 'Integer';
		return dataType; // Return as-is if not recognized
	}

	/**
	 * Create a single measurement record
	 * Validates siteId or cicSiteId exists before creating
	 */
	private async createSingleMeasurement(
		siteId: string | undefined,
		cicSiteId: number | undefined,
		deviceSn: string,
		pushTime: Date,
		measurementItem: any,
		metadata: any,
	): Promise<SmartMonitoringDeviceMeasurement> {
		// Create measurement record
		const measurement = await this.measurementModel.create({
			siteId,
			cicSiteId,
			deviceSn,
			pushTime,
			measurementType: measurementItem.type,
			dataType: this.normalizeDataType(measurementItem.dataType),
			value: measurementItem.value,
			unit: measurementItem.unit,
			metadata: metadata || null,
		});

		return measurement;
	}

	/**
	 * Create measurement records from a DTO
	 * Validates siteId or cicSiteId exists before creating
	 * Creates one record per measurement in the measurement array
	 */
	async create(measurementDto: PushMeasurementDto): Promise<SmartMonitoringDeviceMeasurement[]> {
		// Validate that at least one of siteId or cicSiteId is provided
		if (!measurementDto.siteId && !measurementDto.cicSiteId) {
			throw new BadRequestException('Either siteId or cicSiteId is required');
		}

		// Validate siteId exists if provided
		if (measurementDto.siteId) {
			try {
				await this.organizationsService.findOne(measurementDto.siteId);
			} catch (error) {
				if (error instanceof NotFoundException) {
					throw new BadRequestException(
						`Invalid siteId: ${measurementDto.siteId}. Please ensure the siteId exists in the organizations table.`,
					);
				}
				throw error;
			}
		}

		// Validate cicSiteId exists if provided
		if (measurementDto.cicSiteId) {
			try {
				await this.organizationsService.findByCicSiteId(measurementDto.cicSiteId);
			} catch (error) {
				if (error instanceof NotFoundException) {
					throw new BadRequestException(
						`Invalid cicSiteId: ${measurementDto.cicSiteId}. Please ensure the cicSiteId exists in the organizations table.`,
					);
				}
				throw error;
			}
		}

		// Parse pushTime to Date
		const pushTime = new Date(measurementDto.pushTime);
		if (isNaN(pushTime.getTime())) {
			throw new BadRequestException('Invalid pushTime format. Must be ISO 8601 format');
		}

		// Create one record per measurement in the array
		const results: SmartMonitoringDeviceMeasurement[] = [];
		for (const measurementItem of measurementDto.measurement) {
			const measurement = await this.createSingleMeasurement(
				measurementDto.siteId,
				measurementDto.cicSiteId,
				measurementDto.deviceSn,
				pushTime,
				measurementItem,
				measurementDto.metadata,
			);
			results.push(measurement);
		}

		return results;
	}

	/**
	 * Batch create measurement records
	 * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
	 * Processes multiple measurements sequentially
	 */
	async createBatch({ measurements }: PushMeasurementsBatchDto): Promise<SmartMonitoringDeviceMeasurement[]> {
		// Collect all unique siteIds from the batch
		const uniqueSiteIds = [
			...new Set(measurements.map(dto => dto.siteId).filter((id): id is string => id !== undefined)),
		];

		// Collect all unique cicSiteIds from the batch (filter out undefined/null)
		const uniqueCicSiteIds = [
			...new Set(measurements.map(dto => dto.cicSiteId).filter((id): id is number => id !== undefined && id !== null)),
		];

		// Collect all unique deviceSns from the batch
		const uniqueDeviceSns = [
			...new Set(measurements.map(dto => dto.deviceSn)),
		];

		// Validate all siteIds exist in the database
		if (uniqueSiteIds.length > 0) {
			await this.validateSiteIds(uniqueSiteIds);
		}

		// Validate all cicSiteIds exist in the database if provided
		if (uniqueCicSiteIds.length > 0) {
			await this.validateCicSiteIds(uniqueCicSiteIds);
		}

		// Validate all deviceSns exist in the database
		if (uniqueDeviceSns.length > 0) {
			await this.validateDeviceSns(uniqueDeviceSns);
		}

		// Process each measurement DTO in the batch
		const results: SmartMonitoringDeviceMeasurement[] = [];
		for (const dto of measurements) {
			// Validate that at least one of siteId or cicSiteId is provided
			if (!dto.siteId && !dto.cicSiteId) {
				throw new BadRequestException('Either siteId or cicSiteId is required for each measurement');
			}

			// Create all measurements for this DTO (one per item in the measurement array)
			const measurements = await this.create(dto);
			results.push(...measurements);
		}

		return results;
	}

	/**
	 * Validate that all siteIds exist in the organizations table
	 */
	private async validateSiteIds(siteIds: string[]): Promise<void> {
		const invalidSiteIds: string[] = [];

		// Check each siteId
		for (const siteId of siteIds) {
			try {
				await this.organizationsService.findOne(siteId);
			} catch (error) {
				if (error instanceof NotFoundException) {
					invalidSiteIds.push(siteId);
				} else {
					// Re-throw if it's not a NotFoundException
					throw error;
				}
			}
		}

		// If any siteIds are invalid, throw a BadRequestException with all invalid IDs
		if (invalidSiteIds.length > 0) {
			throw new BadRequestException(
				`Invalid siteId(s): ${invalidSiteIds.join(', ')}. Please ensure all siteIds exist in the organizations table.`,
			);
		}
	}

	/**
	 * Validate that all cicSiteIds exist in the organizations table
	 */
	private async validateCicSiteIds(cicSiteIds: number[]): Promise<void> {
		const invalidCicSiteIds: number[] = [];

		// Check each cicSiteId
		for (const cicSiteId of cicSiteIds) {
			try {
				await this.organizationsService.findByCicSiteId(cicSiteId);
			} catch (error) {
				if (error instanceof NotFoundException) {
					invalidCicSiteIds.push(cicSiteId);
				} else {
					// Re-throw if it's not a NotFoundException
					throw error;
				}
			}
		}

		// If any cicSiteIds are invalid, throw a BadRequestException with all invalid IDs
		if (invalidCicSiteIds.length > 0) {
			throw new BadRequestException(
				`Invalid cicSiteId(s): ${invalidCicSiteIds.join(', ')}. Please ensure all cicSiteIds exist in the organizations table.`,
			);
		}
	}

	/**
	 * Validate that all deviceSns exist in the smart_monitoring_devices table
	 */
	private async validateDeviceSns(deviceSns: string[]): Promise<void> {
		const invalidDeviceSns: string[] = [];

		// Check each deviceSn
		for (const deviceSn of deviceSns) {
			try {
				await this.smartMonitoringDevicesService.findByDeviceSn(deviceSn);
			} catch (error) {
				if (error instanceof NotFoundException) {
					invalidDeviceSns.push(deviceSn);
				} else {
					// Re-throw if it's not a NotFoundException
					throw error;
				}
			}
		}

		// If any deviceSns are invalid, throw a BadRequestException with all invalid IDs
		if (invalidDeviceSns.length > 0) {
			throw new BadRequestException(
				`Invalid deviceSn(s): ${invalidDeviceSns.join(', ')}. Please ensure all deviceSns exist in the smart_monitoring_devices table.`,
			);
		}
	}
}

