import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { MonitorLayout } from 'src/database/models/monitor-layout.model';
import { MonitorLayoutConfiguration } from 'src/database/models/monitor-layout-configuration.model';
import { MonitorLayoutPosition } from 'src/database/models/monitor-layout-position.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Company } from 'src/database/models/company.model';
import { CompanySetting } from 'src/database/models/company-setting.model';

const MONITOR_LAYOUTS_CONFIGURATIONS_KEY = 'monitors_layouts_configurations';

const DEFAULT_CONFIGURATION_IDS = [
  '945c061a-094b-11ee-be56-0242ac120001', // 1 Camera (enable_for_new_company)
];

@Injectable()
export class MonitorLayoutsService {
  constructor(
    @InjectModel(MonitorLayout) private monitorLayoutModel: typeof MonitorLayout,
    @InjectModel(MonitorLayoutConfiguration) private monitorLayoutConfigModel: typeof MonitorLayoutConfiguration,
    @InjectModel(MonitorLayoutPosition) private monitorLayoutPositionModel: typeof MonitorLayoutPosition,
  ) {}

  getLayouts(company_code: string) {
    return this.monitorLayoutModel.findAll({
      where: { company_code },
      order: [['name', 'ASC']],
    });
  }

  saveLayout(company_code: string, body: { name: string; configuration_id: string }) {
    return this.monitorLayoutModel.create({
      id: uuidv4(),
      name: body.name,
      company_code,
      configuration_id: body.configuration_id,
    });
  }

  async getLayoutById(id: string) {
    const layout = await this.monitorLayoutModel.findOne({
      where: { id },
      include: [
        {
          model: MonitorLayoutConfiguration,
          required: false,
          attributes: ['name', 'total_columns', 'cols'],
          on: { '$configuration.id$': { [Op.col]: '`MonitorLayout`.`configuration_id`' } },
        },
        {
          model: MonitorLayoutPosition,
          attributes: ['col', 'id'],
          required: false,
          include: [
            {
              model: Monitor,
              required: false,
              attributes: ['id', 'name', 'snapshot', 'connection_uri', 'sub_connection_uri', 'rtmp_uri', 'company_code'],
              on: { '$positions.monitor_id$': { [Op.col]: '`positions->monitor`.`id`' } },
            },
          ],
        },
      ],
    });

    if (!layout) return null;

    const resp: any = {
      name: layout.name,
      company_code: layout.company_code,
      layout: {
        name: layout.configuration?.name,
        configuration_id: layout.configuration_id ?? undefined,
        total_columns: layout.configuration?.total_columns,
        activated: !!layout.configuration,
        positions: [],
      },
    };

    let mapMonitorsByCol: Record<number, any> = {};
    if (layout.positions && Array.isArray(layout.positions)) {
      mapMonitorsByCol = layout.positions.reduce((pre, cur) => ({ ...pre, [cur.col]: cur }), {});
    }

    if (layout.configuration && layout.configuration.cols) {
      resp.layout.positions = (layout.configuration.cols as any[]).map((c: any) => {
        const el: any = {
          id: undefined,
          has_monitor: false,
          monitor: undefined,
          grid_settings: { ...c },
        };
        const pos = mapMonitorsByCol[c.col];
        if (pos && pos.monitor) {
          el.has_monitor = true;
          el.monitor = pos.monitor;
          el.id = pos.id;
        }
        return el;
      });
    }

    return resp;
  }

  async updateLayout(id: string, body: { name?: string; configuration_id?: string }) {
    await this.monitorLayoutModel.update(
      {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.configuration_id !== undefined && { configuration_id: body.configuration_id }),
      },
      { where: { id } },
    );
    return this.monitorLayoutModel.findOne({ where: { id } });
  }

  async deleteLayout(id: string) {
    await this.monitorLayoutModel.destroy({ where: { id } });
    return { status: 1 };
  }

  async setLayoutPosition(layoutId: string, company_code: string, col: number, monitor_id: string | null) {
    const existing = await this.monitorLayoutPositionModel.findOne({
      where: { col, layout_id: layoutId, company_code },
      attributes: ['id', 'monitor_id'],
    });

    if (existing) {
      if (existing.monitor_id !== monitor_id) {
        existing.monitor_id = monitor_id;
        await existing.save();
      }
      return { id: existing.id, status: 'updated' };
    }

    const result = await this.monitorLayoutPositionModel.create({
      id: uuidv4(),
      layout_id: layoutId,
      company_code,
      monitor_id,
      col,
    });

    return { id: result.id, status: 'created' };
  }

  getLayoutConfigurations() {
    return this.monitorLayoutConfigModel.findAll({ order: [['order', 'ASC']] });
  }

  async getLayoutConfigurationsByCompany(siteId: string) {
    const company = await Company.findOne({ where: { siteId } });
    if (!company) return [];

    const setting = await CompanySetting.findOne({
      where: { company_id: company.id, key: MONITOR_LAYOUTS_CONFIGURATIONS_KEY },
    });

    const configuredIds: string[] = setting?.value ? JSON.parse(setting.value) : [];
    const ids = configuredIds.length > 0 ? configuredIds : DEFAULT_CONFIGURATION_IDS;

    return this.monitorLayoutConfigModel.findAll({
      where: { id: { [Op.in]: ids } },
      order: [['order', 'ASC']],
    });
  }
}
