import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDeviceAlert } from '../../database/models/smart-monitoring-device-alert.model';
import { PushAlertDto } from '../dto/push-alert.dto';
import { OrganizationsService } from '../../organizations/organizations.service';
import { SmartMonitoringDevicesService } from './smart-monitoring-devices.service';
import { PushAlertsBatchDto } from '../dto/push-alerts-batch.dto';
import { UpdateAlertHandlingStatusDto } from '../dto/update-alert-handling-status.dto';
import { AlertType, AlertTypeLabels, AlertTypesRequiringNum } from '../enums/alert-type.enum';

/**
 * Service for managing Smart Monitoring Device Alert data
 */
@Injectable()
export class SmartMonitoringAlertsService {
	constructor(
		@InjectModel(SmartMonitoringDeviceAlert)
		private alertModel: typeof SmartMonitoringDeviceAlert,
		private organizationsService: OrganizationsService,
		private smartMonitoringDevicesService: SmartMonitoringDevicesService,
	) { }

	/**
	 * Create a single alert record
	 * Validates siteId or cicSiteId exists before creating
	 */
	private async createSingleAlert(
		siteId: string | undefined,
		cicSiteId: number | undefined,
		deviceSn: string,
		pushTime: Date,
		alertId: string,
		alertType: AlertType,
		alertLevel: number,
		alertMessage: any,
		alertTime: Date,
		alertNum: number | undefined,
		metadata: any,
	): Promise<SmartMonitoringDeviceAlert> {
		// Create alert record
		const alert = await this.alertModel.create({
			siteId,
			cicSiteId,
			deviceSn,
			pushTime,
			alertId,
			alertType,
			alertLevel,
			alertMessage,
			alertTime,
			alertNum: alertNum || null,
			metadata: metadata || null,
		});

		return alert;
	}

	/**
	 * Create alert record from a DTO
	 * Validates siteId or cicSiteId exists before creating
	 */
	async create(alertDto: PushAlertDto): Promise<SmartMonitoringDeviceAlert> {
		// Validate that at least one of siteId or cicSiteId is provided
		if (!alertDto.siteId && !alertDto.cicSiteId) {
			throw new BadRequestException('Either siteId or cicSiteId is required');
		}

		let finalSiteId: string | undefined = alertDto.siteId;
		let finalCicSiteId: number | undefined = alertDto.cicSiteId;

		// Validate siteId exists if provided
		if (alertDto.siteId) {
			try {
				await this.organizationsService.findOne(alertDto.siteId);
			} catch (error) {
				if (error instanceof NotFoundException) {
					throw new BadRequestException(
						`Invalid siteId: ${alertDto.siteId}. Please ensure the siteId exists in the organizations table.`,
					);
				}
				throw error;
			}
		}

		// Validate cicSiteId exists if provided, and look up siteId if only cicSiteId is provided
		if (alertDto.cicSiteId) {
			try {
				const organization = await this.organizationsService.findByCicSiteId(alertDto.cicSiteId);
				// If siteId was not provided, use the siteId from the organization
				if (!finalSiteId) {
					finalSiteId = organization.siteId;
				}
			} catch (error) {
				if (error instanceof NotFoundException) {
					throw new BadRequestException(
						`Invalid cicSiteId: ${alertDto.cicSiteId}. Please ensure the cicSiteId exists in the organizations table.`,
					);
				}
				throw error;
			}
		}

		// Validate deviceSn exists
		try {
			await this.smartMonitoringDevicesService.findByDeviceSn(alertDto.deviceSn);
		} catch (error) {
			if (error instanceof NotFoundException) {
				throw new BadRequestException(
					`Invalid deviceSn: ${alertDto.deviceSn}. Please ensure the deviceSn exists in the smart_monitoring_devices table.`,
				);
			}
			throw error;
		}

		// Validate alertNum is provided when required
		if (AlertTypesRequiringNum.includes(alertDto.alertType) && alertDto.alertNum === undefined) {
			throw new BadRequestException(
				`alertNum is required when alertType is ${alertDto.alertType} (${AlertTypeLabels[alertDto.alertType]})`,
			);
		}

		// Parse pushTime to Date
		const pushTime = new Date(alertDto.pushTime);
		if (isNaN(pushTime.getTime())) {
			throw new BadRequestException('Invalid pushTime format. Must be ISO 8601 format');
		}

		// Parse alertTime to Date
		const alertTime = new Date(alertDto.alertTime);
		if (isNaN(alertTime.getTime())) {
			throw new BadRequestException('Invalid alertTime format. Must be ISO 8601 format');
		}

		// Check if alertId already exists
		const existingAlert = await this.alertModel.findOne({
			where: { alertId: alertDto.alertId },
		});
		if (existingAlert) {
			throw new BadRequestException(`Alert with alertId ${alertDto.alertId} already exists`);
		}

		// Create alert record
		const alert = await this.createSingleAlert(
			finalSiteId,
			finalCicSiteId,
			alertDto.deviceSn,
			pushTime,
			alertDto.alertId,
			alertDto.alertType,
			alertDto.alertLevel,
			alertDto.alertMessage,
			alertTime,
			alertDto.alertNum,
			alertDto.metadata,
		);

		return alert;
	}

	/**
	 * Batch create alert records
	 * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
	 * Processes multiple alerts sequentially
	 */
	async createBatch({ alerts }: PushAlertsBatchDto): Promise<SmartMonitoringDeviceAlert[]> {
		// Collect all unique siteIds from the batch
		const uniqueSiteIds = [
			...new Set(alerts.map(dto => dto.siteId).filter((id): id is string => id !== undefined)),
		];

		// Collect all unique cicSiteIds from the batch (filter out undefined/null)
		const uniqueCicSiteIds = [
			...new Set(alerts.map(dto => dto.cicSiteId).filter((id): id is number => id !== undefined && id !== null)),
		];

		// Collect all unique deviceSns from the batch
		const uniqueDeviceSns = [
			...new Set(alerts.map(dto => dto.deviceSn)),
		];

		// Collect all unique alertIds from the batch
		const uniqueAlertIds = [
			...new Set(alerts.map(dto => dto.alertId)),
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

		// Check for duplicate alertIds in the batch
		if (uniqueAlertIds.length !== alerts.length) {
			throw new BadRequestException('Duplicate alertIds found in the batch');
		}

		// Check if any alertIds already exist in the database
		await this.validateAlertIds(uniqueAlertIds);

		// Process each alert DTO in the batch
		const results: SmartMonitoringDeviceAlert[] = [];
		for (const dto of alerts) {
			// Validate that at least one of siteId or cicSiteId is provided
			if (!dto.siteId && !dto.cicSiteId) {
				throw new BadRequestException('Either siteId or cicSiteId is required for each alert');
			}

			// Create alert
			const alert = await this.create(dto);
			results.push(alert);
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

	/**
	 * Validate that all alertIds don't already exist in the database
	 */
	private async validateAlertIds(alertIds: string[]): Promise<void> {
		const existingAlerts = await this.alertModel.findAll({
			where: { alertId: alertIds },
			attributes: ['alertId'],
		});

		if (existingAlerts.length > 0) {
			const existingAlertIds = existingAlerts.map(a => a.alertId);
			throw new BadRequestException(
				`Alert(s) with alertId(s) ${existingAlertIds.join(', ')} already exist(s)`,
			);
		}
	}

	/**
	 * Update handling status for multiple alerts in batch
	 * CIC 14.4HW-SW-004 Push alert handling status
	 */
	async updateHandlingStatus(alerts: UpdateAlertHandlingStatusDto[]): Promise<SmartMonitoringDeviceAlert[]> {
		// Collect all unique alertIds from the batch
		const alertIds = alerts.map(a => a.alertId);

		// Validate that all alertIds exist in the database
		const existingAlerts = await this.alertModel.findAll({
			where: { alertId: alertIds },
		});

		const existingAlertIds = new Set(existingAlerts.map(a => a.alertId));
		const missingAlertIds = alertIds.filter(id => !existingAlertIds.has(id));

		if (missingAlertIds.length > 0) {
			throw new BadRequestException(
				`Alert(s) with alertId(s) ${missingAlertIds.join(', ')} not found`,
			);
		}

		// Process each alert update
		const results: SmartMonitoringDeviceAlert[] = [];
		for (const updateDto of alerts) {
			// Validate handleTime is provided when status is 2 (Processed)
			if (updateDto.alertStatus === 2 && !updateDto.handleTime) {
				throw new BadRequestException(
					`handleTime is required when alertStatus is 2 (Processed) for alertId: ${updateDto.alertId}`,
				);
			}

			// Parse pushTime to Date
			const pushTime = new Date(updateDto.pushTime);
			if (isNaN(pushTime.getTime())) {
				throw new BadRequestException(
					`Invalid pushTime format for alertId ${updateDto.alertId}. Must be ISO 8601 format`,
				);
			}

			// Parse handleTime to Date if provided
			let handleTime: Date | null = null;
			if (updateDto.handleTime) {
				handleTime = new Date(updateDto.handleTime);
				if (isNaN(handleTime.getTime())) {
					throw new BadRequestException(
						`Invalid handleTime format for alertId ${updateDto.alertId}. Must be ISO 8601 format`,
					);
				}
			}

			// Find the alert
			const alert = existingAlerts.find(a => a.alertId === updateDto.alertId);
			if (!alert) {
				throw new NotFoundException(`Alert with alertId ${updateDto.alertId} not found`);
			}

			// Update the alert
			alert.alertStatus = updateDto.alertStatus;
			alert.pushTime = pushTime;
			alert.handleTime = handleTime;
			await alert.save();

			results.push(alert);
		}

		return results;
	}
}

