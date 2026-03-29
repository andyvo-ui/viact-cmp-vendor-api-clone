import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MobileCaptureRecord } from 'src/database/models/mobile-capture-record.model';
import { MobileCaptureService } from './mobile-capture.service';
import { MobileCaptureController } from './mobile-capture.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([MobileCaptureRecord])],
  controllers: [MobileCaptureController],
  providers: [MobileCaptureService],
})
export class MobileCaptureModule {}
