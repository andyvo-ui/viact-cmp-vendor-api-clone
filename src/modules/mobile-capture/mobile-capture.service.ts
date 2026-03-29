import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { v4 as uuidv4 } from 'uuid';
import { MobileCaptureRecord } from 'src/database/models/mobile-capture-record.model';

@Injectable()
export class MobileCaptureService {
  constructor(
    @InjectModel(MobileCaptureRecord)
    private readonly mobileCaptureRecordModel: typeof MobileCaptureRecord,
  ) {}

  async findAll(siteId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const { rows, count } = await this.mobileCaptureRecordModel.findAndCountAll({
      where: { siteId },
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });
    return { data: rows, total: count, page, limit, total_pages: Math.ceil(count / limit) };
  }

  async findOne(id: string, siteId: string): Promise<MobileCaptureRecord> {
    const record = await this.mobileCaptureRecordModel.findOne({
      where: { id, siteId },
    });
    if (!record) throw new NotFoundException('Capture record not found');
    return record;
  }

  async uploadPhoto(
    lat: string,
    lng: string,
    accuracy: string,
    siteId: string,
    created_by: string,
  ): Promise<MobileCaptureRecord> {
    // S3 not available in CMP — stub with placeholder URL
    return this.mobileCaptureRecordModel.create({
      id: uuidv4(),
      siteId,
      created_by,
      photo_url: null, // TODO: integrate S3 when available
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      accuracy: accuracy ? parseFloat(accuracy) : null,
      notes: '',
    } as any);
  }

  async uploadCombined(
    lat: string,
    lng: string,
    accuracy: string,
    notes: string,
    siteId: string,
    created_by: string,
  ): Promise<MobileCaptureRecord> {
    // S3 not available in CMP — stub with placeholder URLs
    return this.mobileCaptureRecordModel.create({
      id: uuidv4(),
      siteId,
      created_by,
      photo_url: null, // TODO: integrate S3 when available
      video_url: null, // TODO: integrate S3 when available
      audio_url: null, // TODO: integrate S3 when available
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      accuracy: accuracy ? parseFloat(accuracy) : null,
      notes: notes || '',
    } as any);
  }

  async updateNotes(
    captureId: string,
    notes: string,
    siteId: string,
  ): Promise<MobileCaptureRecord> {
    const record = await this.mobileCaptureRecordModel.findOne({
      where: { id: captureId, siteId },
    });
    if (!record) throw new NotFoundException('Capture record not found');
    await record.update({ notes });
    return record;
  }

  async updateCoordinates(
    captureId: string,
    lat: number,
    lng: number,
    accuracy: number | null,
    siteId: string,
  ): Promise<MobileCaptureRecord> {
    const record = await this.mobileCaptureRecordModel.findOne({
      where: { id: captureId, siteId },
    });
    if (!record) throw new NotFoundException('Capture record not found');
    await record.update({ lat, lng, accuracy });
    return record;
  }

  async update(captureId: string, payload: any, siteId: string): Promise<MobileCaptureRecord> {
    const record = await this.mobileCaptureRecordModel.findOne({ where: { id: captureId, siteId } });
    if (!record) throw new NotFoundException('Capture record not found');
    await record.update(payload);
    return record;
  }

  async remove(captureId: string, siteId: string): Promise<{ id: string; deleted: boolean }> {
    const count = await this.mobileCaptureRecordModel.destroy({ where: { id: captureId, siteId } });
    if (!count) throw new NotFoundException('Capture record not found');
    return { id: captureId, deleted: true };
  }
}
