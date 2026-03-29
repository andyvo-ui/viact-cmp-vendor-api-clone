import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { LayoutsService } from './layouts.service';

const defaultLayoutTemplate = [
  { w: 6, h: 4, x: 6, y: 4, i: 'c487d6c2-d7bc-43d7-b8fd-fee2c8c8bd1a', minW: 3, minH: 3, moved: false, static: false, isDraggable: true, isResizable: true, idComponent: 'camera' },
  { w: 6, h: 4, x: 0, y: 4, i: 'f247ef7b-3e31-4c24-b991-81611e7bf9b4', minW: 3, minH: 3, moved: false, static: false, isDraggable: true, isResizable: true, idComponent: 'overview' },
  { w: 6, h: 4, x: 6, y: 0, i: '3badb540-c341-43c6-a5d4-9363ba3429d8', minW: 3, minH: 3, moved: false, static: false, isDraggable: true, isResizable: true, idComponent: 'instant_alert' },
  { w: 6, h: 4, x: 0, y: 0, i: '41935339-4a95-4101-8949-2b87cdb7f533', minW: 3, minH: 3, moved: false, static: false, isDraggable: true, isResizable: true, idComponent: 'alert' },
];

@Controller('v2/layouts')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class LayoutsController {
  constructor(private readonly layoutsService: LayoutsService) {}

  @Post()
  async createUserLayout(
    @Body() data: { configs: string; name: string; resources: any },
    @AuthUser() user: AuthUserType,
  ) {
    return this.layoutsService.createLayout({
      configs: data.configs,
      name: data.name,
      resources: JSON.stringify(data.resources),
      username: user.username,
      company_code: user.siteId,
    });
  }

  @Put(':id')
  async updateUserLayout(
    @Param('id') id: string,
    @Body() data: { configs?: string; name?: string; resources?: any; background_pdf_file?: any },
  ) {
    const existLayout = await this.layoutsService.findOneLayout({ id });
    if (!existLayout) throw new Error('Update a layout met error!');

    return this.layoutsService.updateOne(id, {
      configs: data.configs,
      name: data.name,
      resources: data.resources ? JSON.stringify(data.resources) : undefined,
      background_pdf_file: data.background_pdf_file,
    });
  }

  @Get()
  async getUserLayouts(@AuthUser() user: AuthUserType) {
    const { username, siteId: company_code, role } = user;

    if (['super_admin', 'bd'].includes(role)) {
      const isExistedLayoutReport = await this.layoutsService.isExistedLayoutReport(username, company_code);
      if (!isExistedLayoutReport) {
        const cloneLayout = await this.layoutsService.getById('layout_monthly_report_default');
        if (cloneLayout) {
          await this.layoutsService.createLayout({
            configs: cloneLayout.configs,
            name: cloneLayout.name,
            resources: cloneLayout.resources,
            username,
            company_code,
            background_pdf_file: cloneLayout.background_pdf_file,
            is_layout_report: true,
          });
        }
      }
    }

    await this.layoutsService.createProductivityLayout(username, company_code);

    let layouts = await this.layoutsService.findAllLayouts(username, company_code);

    const userLayouts = layouts.filter((layout) => layout.is_layout_report === false);
    if (!userLayouts || userLayouts.length === 0) {
      await this.layoutsService.createLayout({
        configs: JSON.stringify(defaultLayoutTemplate),
        name: 'Default Layout',
        resources: JSON.stringify([]),
        username,
        company_code,
        background_pdf_file: null,
        is_layout_report: false,
      });
      layouts = await this.layoutsService.findAllLayouts(username, company_code);
    }

    if (!layouts) throw new Error('Get a layout met error!');

    const isEnableProductivity = await this.layoutsService.isEnableProductivity(company_code);
    if (!isEnableProductivity) {
      return layouts.filter((layout) => !layout.is_productivity_layout);
    }

    return layouts;
  }

  @Delete(':id')
  async deleteUserLayout(@Param('id') id: string) {
    const result = await this.layoutsService.deleteLayout(id);
    if (!result) throw new Error('Get a layout met error!');
    return result;
  }
}
