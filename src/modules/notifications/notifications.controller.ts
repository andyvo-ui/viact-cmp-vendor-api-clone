import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { NotificationsService } from './notifications.service';

@RawResponse()
@Controller('notifications')
@UseGuards(UmsAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async getAll(
    @Request() req,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const userId = req.user?.sub || req.user?.username;
    const companyCode = req.user?.siteId;

    const filters = { user_id: userId, company_code: companyCode };
    const paginate = {
      limit: limit ? parseInt(limit) : 20,
      offset: offset ? parseInt(offset) : 0,
    };

    const [data, count, unread_count] = await Promise.all([
      this.notificationsService.findAll(filters, paginate),
      this.notificationsService.count(filters),
      this.notificationsService.count({ ...filters, unread: true }),
    ]);

    return { data, count, limit: paginate.limit, unread_count };
  }

  @Post('mark-read')
  async markRead(@Request() req, @Body() body: { ids?: string[] }) {
    const userId = req.user?.sub || req.user?.username;
    const companyCode = req.user?.siteId;

    if (body.ids?.length) {
      await this.notificationsService.markRead(body.ids);
    } else {
      await this.notificationsService.markAllRead({ user_id: userId, company_code: companyCode });
    }
    return {};
  }
}
