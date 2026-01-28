import {
  Controller,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpStatus,
  ParseArrayPipe,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { SoftwareService } from '../services/software.service';
import { AddSoftwareItemDto, UpdateSoftwareDto } from '../dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import {
  CATEGORY_4S_SOFTWARE,
  Category4SSoftwareType,
} from 'src/common/constants/category4s.constant';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * Controller for receiving software data from SP vendor
 * Unified endpoint for all software categories
 * API 5.2 Software APIs
 */
@ApiTags('Software (v0.12)')
@Controller('software')
@UseGuards(OAuth2Guard)
@ApiBearerAuth()
export class SoftwareController {
  constructor(private readonly softwareService: SoftwareService) {}

  /**
   * API 5.2.1 Software-001 Add software related data
   * POST /api/v1/software/{category4S}
   */
  @Post(':category4S')
  @ApiOperation({
    summary: 'Add software related data',
    description:
      'Add software data from SP vendor. Supports e-permit, digitalised-tracking-system, and vr-training categories.',
  })
  @ApiParam({
    name: 'category4S',
    description: 'Software category type',
    enum: Object.values(CATEGORY_4S_SOFTWARE),
    example: 'e-permit',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Software data successfully added',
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
    description: 'Invalid request data or unsupported category4S',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - User does not have access to the specified site',
  })
  @ApiBody({
    type: [AddSoftwareItemDto],
    examples: {
      'E-Permit': {
        value: [
          {
            siteId: '1693279120646',
            cicSiteId: 4338493849,
            epermitProperties: {
              epermitId: '8403438443',
              epermitName: 'xxx e-permit 1',
              epermitUrl: 'https://xxxxx.pdf',
              epermitStatus: 1,
              expirationTime: '2025-01-10T00:00:01+08:00',
              createTime: '2025-05-16T09:00:01+08:00',
            },
          },
        ],
      },
      'Digital Tracking System': {
        value: [
          {
            siteId: '1693279120646',
            cicSiteId: 4338493849,
            plantToolProperties: {
              deviceSn: '9125-0007',
              deviceStatus: 1,
              machineId: '1504855704',
              machineType: 145,
              type: 1,
              operators: 'zhangsan,lisi',
              entryDate: '2023-11-19T12:00:00+08:00',
              departureDate: '2023-11-19T12:00:00+08:00',
              checkStatus: 1,
              imageUrl: 'http://example.com/image.jpg',
              model: 'DGA402',
              safeLoad: '27.82T',
              brand: 'Makita',
              voltage: 2,
              manufacturer: 'test manufacturer',
              certificateNumber: 'C0001',
              certificateStartDate: '2025-04-08T00:00:00+08:00',
              certificateEndDate: '2026-04-08T00:00:00+08:00',
              certificateStatus: 0,
              inspectorId: 4839480343,
              inspectorName: 'kris',
              manufactureDate: '2025-04-08T00:00:00+08:00',
              creator: 'kris',
              createTime: '2025-05-16T09:00:01+08:00',
            },
          },
        ],
      },
      'VR Training': {
        value: [
          {
            siteId: '1693279120646',
            cicSiteId: 4338493849,
            trainingRecordProperties: {
              trainingId: 'P49348934',
              trainingType: 2,
              trainingName: 'process 1',
              disclosingParty: 'roman',
              disclosingRecipient: ['Jack', 'Iris', 'Micky'],
            },
          },
        ],
      },
    },
  })
  async addSoftwareData(
    @Param('category4S') category4S: string,
    @Body(new ParseArrayPipe({ items: AddSoftwareItemDto }))
    items: AddSoftwareItemDto[],
  ) {
    this.validateCategory4S(category4S);

    // Convert items to ensure DTO instances (safety check for HTTP requests)
    await this.softwareService.addSoftwareData(category4S as Category4SSoftwareType, items);

    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * API 5.2.2 Software-002 Update software related data
   * PATCH /api/v1/software/{category4S}/{id}
   */
  @Patch(':category4S/:id')
  @ApiOperation({
    summary: 'Update software related data',
    description:
      'Update software data from SP vendor. All fields are optional. ' +
      'For e-permit, id is epermitId. For digitalised-tracking-system, id is deviceSn. For vr-training, id is trainingId.',
  })
  @ApiParam({
    name: 'category4S',
    description: 'Software category type',
    enum: Object.values(CATEGORY_4S_SOFTWARE),
    example: 'e-permit',
  })
  @ApiParam({
    name: 'id',
    description: 'Software item ID (epermitId, deviceSn, or trainingId depending on category)',
    example: '8403438443',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Software data successfully updated',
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
    description: 'Invalid request data or unsupported category4S',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - User does not have access to the specified site',
  })
  @ApiBody({
    type: UpdateSoftwareDto,
    examples: {
      'E-Permit': {
        value: {
          siteId: '1693279120646',
          cicSiteId: 4338493849,
          epermitProperties: {
            epermitName: 'xxx e-permit 1',
            epermitUrl: 'https://xxxxx.pdf',
            epermitStatus: 1,
            expirationTime: '2025-01-10T00:00:01+08:00',
            createTime: '2025-05-16T09:00:01+08:00',
          },
        },
      },
      'Digital Tracking System': {
        value: {
          siteId: '1693279120646',
          cicSiteId: 4338493849,
          plantToolProperties: {
            machineId: '1504855704',
            machineType: 145,
            type: 1,
            deviceSn: '9125-0007',
            deviceStatus: 1,
            operators: 'zhangsan,lisi',
            entryDate: '2025-05-16',
            departureDate: '2026-05-16',
            imageUrl: 'https://xxxx.jpeg',
            model: 'DGA402',
            safeLoad: '27.82T',
            brand: 'Makita',
            voltage: 2,
            manufacturer: 'test manufacturer',
            manufactureDate: '2025-04-08',
            certificateNumber: 'c0001',
            certificateStartDate: '2025-10-08',
            certificateEndDate: '2026-10-08',
            certificateStatus: 0,
            checkStatus: 1,
            inspectorId: 4839480343,
            inspectorName: 'kris',
            createTime: '2025-05-16T09:00:01+08:00',
            creator: 'kris',
          },
        },
      },
      'VR Training': {
        value: {
          siteId: '1693279120646',
          cicSiteId: 4338493849,
          trainingRecordProperties: {
            trainingName: 'Updated process 1',
            disclosingParty: 'roman',
            disclosingRecipient: ['Jack', 'Iris'],
          },
        },
      },
    },
  })
  async updateSoftwareData(
    @Param('category4S') category4S: string,
    @Param('id') id: string,
    @Body() updateDto: UpdateSoftwareDto,
  ) {
    this.validateCategory4S(category4S);

    await this.softwareService.updateSoftwareData(
      category4S as Category4SSoftwareType,
      id,
      updateDto,
    );

    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * API 5.2.3 Software-003 Delete software related data
   * DELETE /api/v1/software/{category4S}/{id}
   */
  @Delete(':category4S/:id')
  @ApiOperation({
    summary: 'Delete software related data',
    description:
      'Delete software data from SP vendor. ' +
      'For e-permit, id is epermitId. For digitalised-tracking-system, id is deviceSn. For vr-training, id is trainingId.',
  })
  @ApiParam({
    name: 'category4S',
    description: 'Software category type',
    enum: Object.values(CATEGORY_4S_SOFTWARE),
    example: 'e-permit',
  })
  @ApiParam({
    name: 'id',
    description: 'Software item ID (epermitId, deviceSn, or trainingId depending on category)',
    example: '8403438443',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Software data successfully deleted',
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
    description: 'Invalid request data or unsupported category4S',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  async deleteSoftwareData(
    @Param('category4S') category4S: string,
    @Param('id') id: string,
    @AuthUser() user: AuthUserType,
  ) {
    this.validateCategory4S(category4S);

    await this.softwareService.deleteSoftwareData(
      category4S as Category4SSoftwareType,
      id,
      user.siteId,
      user.cicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Validate category4S parameter
   */
  private validateCategory4S(category4S: string): void {
    const validCategories = Object.values(CATEGORY_4S_SOFTWARE);
    if (!validCategories.includes(category4S as any)) {
      throw new BadRequestException(
        `Invalid category4S: ${category4S}. Must be one of: ${validCategories.join(', ')}`,
      );
    }
  }
}
