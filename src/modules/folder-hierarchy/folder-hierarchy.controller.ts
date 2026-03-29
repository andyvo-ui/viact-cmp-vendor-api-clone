import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

@Controller('folder-hierarchy')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class FolderHierarchyController {
  @Get('organization/:orgId')
  async getByOrg(@Param('orgId') orgId: string) {
    return {};
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return {};
  }
}
