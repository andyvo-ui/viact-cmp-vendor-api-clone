import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { SmartGateController } from './smart-gate.controller';

@Module({
  imports: [AuthModule],
  controllers: [SmartGateController],
})
export class SmartGateModule {}
