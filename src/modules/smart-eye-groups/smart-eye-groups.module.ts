import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { SmartEyeGroupsController } from './smart-eye-groups.controller';

@Module({
  imports: [AuthModule],
  controllers: [SmartEyeGroupsController],
})
export class SmartEyeGroupsModule {}
