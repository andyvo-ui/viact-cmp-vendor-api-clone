import {
  Controller, Post, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';

@RawResponse()
@Controller()
@UseGuards(UmsAuthGuard)
export class FileUploadController {
  constructor(private configService: ConfigService) {}

  private async saveFile(file: any): Promise<string> {
    const filename = `${uuidv4()}${path.extname(file.originalname)}`;
    const uploadDir = '/tmp/viact-uploads';
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, filename), file.buffer);
    return `/uploads/${filename}`;
  }

  @Post('file-upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: any) {
    if (!file) throw new Error('No file provided');
    const url = await this.saveFile(file);
    return { url, filename: file.originalname, size: file.size };
  }

  @Post('v2/file-upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFileV2(@UploadedFile() file: any) {
    return this.uploadFile(file);
  }
}
