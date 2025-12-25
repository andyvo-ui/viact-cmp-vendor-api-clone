import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('OAuth')
@Controller('oauth')
export class AuthController {}
