import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FcmDeviceToken } from 'src/database/models/fcm-device-token.model';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import * as crypto from 'crypto';

function md5(str: string) {
  return crypto.createHash('md5').update(str).digest('hex');
}

@RawResponse()
@Controller('fcm')
export class FcmController {
  constructor(
    @InjectModel(FcmDeviceToken)
    private readonly fcmModel: typeof FcmDeviceToken,
  ) {}

  @UseGuards(UmsAuthGuard)
  @Get()
  getAll() {
    return this.fcmModel.findAll();
  }

  @UseGuards(UmsAuthGuard)
  @Post('device-token')
  async saveDeviceToken(
    @Body('token') token: string,
    @Body('device_info') device_info: any,
    @Request() req,
  ) {
    const user_id = req.user?.sub ?? '';
    const id = md5(token);
    await this.fcmModel.upsert({ id, token, user_id, device_info: device_info || {} });
    return { id };
  }

  @UseGuards(UmsAuthGuard)
  @Delete('device-token')
  async deleteDeviceToken(@Query('token') token: string) {
    const id = md5(token);
    const status = await this.fcmModel.destroy({ where: { id } });
    return { status };
  }

  @Post('client-report-debugger')
  report(@Body('data') data: any) {
    return {};
  }
}
