import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Permit } from 'src/database/models/permit.model';
import { PermitTemplate } from 'src/database/models/permit-template.model';
import { PermitSignature } from 'src/database/models/permit-signature.model';
import { PermitController } from './permit.controller';
import { PermitTemplateController } from './permit-template.controller';
import { PermitSignatureController } from './permit-signature.controller';
import { PermitService } from './permit.service';

@Module({
  imports: [
    AuthModule,
    SequelizeModule.forFeature([Permit, PermitTemplate, PermitSignature]),
  ],
  controllers: [PermitController, PermitTemplateController, PermitSignatureController],
  providers: [PermitService],
})
export class PermitModule {}
