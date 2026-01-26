import { Controller, Post, Delete, Body, HttpStatus, ParseArrayPipe, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { EPermitService } from '../services/e-permit.service';
import { EPermitAlertsService } from '../services/e-permit-alerts.service';
import { UpsertEPermitDto } from '../dto/upsert-e-permit.dto';
import { PushEPermitAlertDto } from '../dto/push-alert.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * Controller for managing E-Permit data
 */
@ApiExcludeController()
@ApiTags('E-Permit Management')
@Controller('measurementTypes/E_Permit')
@ApiBearerAuth()
export class EPermitController {
  constructor(
    private readonly ePermitService: EPermitService,
    private readonly ePermitAlertsService: EPermitAlertsService,
  ) {}

  /**
   * Push E-Permit data (upsert) - batch
   * 20.1SW-PTW-001 Push E-Permit data
   */
  @Post('addEpermit')
  @ApiOperation({
    summary: 'Push E-Permit data (20.1SW-PTW-001)',
    description:
      'Create or update E-Permit data in batch. This API enables digital submission and updates of work permits for high-risk activities, capturing permit details, status changes, and PDF documentation. ' +
      'It supports the complete permit lifecycle from application through expiration, ensuring real-time synchronization between field operations and safety management systems. ' +
      'If epermitId exists for the same cicSiteId, it updates the record; otherwise, it inserts a new record. ' +
      'Each e-permit must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of e-permit objects.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'E-Permit data successfully inserted or updated',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data or organization not found',
  })
  @ApiBody({
    type: [UpsertEPermitDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            epermitId: '8403438443',
            epermitName: 'xxx e-permit 1',
            epermitUrl: 'https://xxxxx.pdf',
            status: 1,
            expirationTime: '2025-01-10T00:00:01+08:00',
            createTime: '2025-01-03T10:19:32+08:00',
          },
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            epermitId: '8403438444',
            epermitName: 'xxx E-permit2',
            epermitUrl: 'https://xxxxx.pdf',
            status: 1,
            expirationTime: '2025-01-10T00:00:01+08:00',
            createTime: '2025-01-03T10:19:32+08:00',
          },
        ],
      },
    },
  })
  async pushEPermit(
    @Body(new ParseArrayPipe({ items: UpsertEPermitDto }))
    ePermits: UpsertEPermitDto[],
  ) {
    await this.ePermitService.upsertEPermits(ePermits);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Delete an E-Permit data by epermitId
   * 20.2SW-PTW-002 Delete E-Permit data
   */
  @Delete('deleteEpermit/:epermitId')
  async deleteEPermit(@Param('epermitId') epermitId: string, @AuthUser() user: AuthUserType) {
    await this.ePermitService.deleteEPermits([epermitId], user.siteId, user.cicSiteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push E-Permit alert data (batch operation)
   * 20.3SW-PTW-003 Push alerts data
   */
  @Post('alerts')
  @ApiOperation({
    summary: 'Push E-Permit alert data (20.3SW-PTW-003)',
    description:
      'Insert E-Permit alert data in batch. Receives real-time alerts related to permit-to-work operations, including expiration warnings, safety violations, and access control alerts. Processes structured reports with operator details, severity levels (0-2), and multilingual messages (EN/SC/TC). Captures 7 alert types from permit expiration to safety violations. Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert data successfully inserted',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data',
  })
  @ApiBody({
    type: [PushEPermitAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            epermitId: '8403438443',
            pushTime: '2025-01-10T15:41:43+08:00',
            alertId: '434803328403',
            alertLevel: 1,
            alertTime: '2025-01-10T15:41:43+08:00',
            alertType: 'permit-expiring-soon',
            alertMessage: {
              'en-HK': 'Permit expiring in 2 hours',
              'zh-HK': '許可證將於2小時後到期',
              'zh-CN': '许可证将于2小时后到期',
            },
            metadata: {
              notifyRecipient: {
                StaffID: '5743763',
                name: 'Mike',
                phone: '65460369',
              },
            },
          },
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            epermitId: '8403438444',
            pushTime: '2025-01-10T16:00:00+08:00',
            alertId: '434803328404',
            alertLevel: 2,
            alertTime: '2025-01-10T16:00:00+08:00',
            alertType: 'safety-violation',
            alertMessage: {
              'en-HK': 'Safety violation detected',
              'zh-HK': '檢測到安全違規',
              'zh-CN': '检测到安全违规',
            },
            metadata: {
              notifyRecipient: {
                StaffID: '5743762',
                name: 'Jack',
                phone: '65460440',
              },
            },
          },
        ],
      },
    },
  })
  async pushAlerts(
    @Body(new ParseArrayPipe({ items: PushEPermitAlertDto }))
    alerts: PushEPermitAlertDto[],
  ) {
    await this.ePermitAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push alert handling status (batch operation)
   * 20.4SW-PTW-004 Push alert handling status
   */
  @Post('alertsHandlingStatus')
  @ApiOperation({
    summary: 'Push alert handling status (20.4SW-PTW-004)',
    description:
      'Update the handling status of multiple E-Permit alerts in a single request. Accepts an array of alert IDs with their new status (0-Unprocessed, 1-Processing, 2-Processed) and timestamps. handleTime is required when status is 2 (Processed). Ensures accurate tracking of response times and workflow state synchronization.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert handling status successfully updated',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data',
  })
  @ApiBody({
    type: [UpdateAlertHandlingStatusDto],
    examples: {
      Sample01: {
        value: [
          {
            alertId: '40384093843',
            alertStatus: 2,
            pushTime: '2025-01-10T19:00:02+08:00',
            handleTime: '2025-01-10T19:00:02+08:00',
          },
          {
            alertId: '40384093844',
            alertStatus: 2,
            pushTime: '2025-01-10T19:00:02+08:00',
            handleTime: '2025-01-10T19:00:02+08:00',
          },
        ],
      },
    },
  })
  async updateAlertHandlingStatus(
    @Body(new ParseArrayPipe({ items: UpdateAlertHandlingStatusDto }))
    alerts: UpdateAlertHandlingStatusDto[],
  ) {
    await this.ePermitAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
