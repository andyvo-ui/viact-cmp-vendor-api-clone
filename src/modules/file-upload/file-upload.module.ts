import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { FileUploadController } from './file-upload.controller';

@Module({
  imports: [AuthModule],
  controllers: [FileUploadController],
})
export class FileUploadModule {}
