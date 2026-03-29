import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { FolderHierarchyController } from './folder-hierarchy.controller';

@Module({
  imports: [AuthModule],
  controllers: [FolderHierarchyController],
})
export class FolderHierarchyModule {}
