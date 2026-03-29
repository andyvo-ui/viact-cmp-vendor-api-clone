import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { IncidentLog } from 'src/database/models/incident-log.model';
import { IncidentLogAttachment } from 'src/database/models/incident-log-attachment.model';
import { IncidentLogInvolve } from 'src/database/models/incident-log-involve.model';
import { IncidentLogSafetyTarget } from 'src/database/models/incident-log-safety-target.model';
import { IncidentLogsController } from './incident-logs.controller';
import { IncidentLogsService } from './services/incident-logs.service';
import { IncidentLogsSafetyTargetService } from './services/incident-logs-safety-target.service';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    SequelizeModule.forFeature([
      IncidentLog,
      IncidentLogAttachment,
      IncidentLogInvolve,
      IncidentLogSafetyTarget,
    ]),
    AuthModule,
  ],
  controllers: [IncidentLogsController],
  providers: [IncidentLogsService, IncidentLogsSafetyTargetService],
  exports: [IncidentLogsService, IncidentLogsSafetyTargetService],
})
export class IncidentLogsModule {}
