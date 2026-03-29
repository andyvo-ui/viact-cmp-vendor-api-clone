import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { PermitService } from './permit.service';

@RawResponse()
@Controller('permit-signature')
@UseGuards(UmsAuthGuard)
export class PermitSignatureController {
  constructor(private readonly permitService: PermitService) {}

  @Get()
  findAll(@AuthUser() user: AuthUserType) {
    return this.permitService.findSignatures(user.sub);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: { name: string; image_url: string }) {
    return this.permitService.createSignature(user.sub, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.permitService.deleteSignature(id, user.sub);
  }
}
