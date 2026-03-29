import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { AttendanceRecord } from 'src/database/models/attendance-record.model';
import { AttendanceRecordController } from './attendance-record.controller';
import { AttendanceRecordService } from './attendance-record.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([AttendanceRecord])],
  controllers: [AttendanceRecordController],
  providers: [AttendanceRecordService],
})
export class AttendanceRecordModule {}
