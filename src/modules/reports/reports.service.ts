import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Report } from 'src/database/models/report.model';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Report)
    private readonly reportModel: typeof Report,
  ) {}

  async create(
    createReportDto: CreateReportDto,
    userId: string,
    siteId: string,
  ): Promise<Report> {
    return this.reportModel.create({
      name: createReportDto.name,
      domain: createReportDto.domain,
      template_id: createReportDto.template_id,
      cards: createReportDto.cards,
      global_state: createReportDto.global_state ?? {},
      siteId,
      created_by: userId,
      updated_by: userId,
    } as any);
  }

  async findAll(siteId: string, domain?: string): Promise<Report[]> {
    const where: Record<string, any> = { siteId };
    if (domain) {
      where['domain'] = domain;
    }
    return this.reportModel.findAll({
      where,
      order: [['created_at', 'DESC']],
      attributes: {
        exclude: ['cards'], // Exclude cards for list view performance
      },
    });
  }

  async findOne(id: string, siteId: string): Promise<Report> {
    const report = await this.reportModel.findOne({
      where: { id, siteId },
    });
    if (!report) {
      throw new NotFoundException(`Report with ID ${id} not found`);
    }
    return report;
  }

  async update(
    id: string,
    updateReportDto: UpdateReportDto,
    userId: string,
    siteId: string,
  ): Promise<Report> {
    const report = await this.findOne(id, siteId);
    await report.update({
      ...updateReportDto,
      updated_by: userId,
    });
    return report.reload();
  }

  async remove(id: string, siteId: string): Promise<void> {
    const report = await this.findOne(id, siteId);
    await report.destroy();
  }
}
