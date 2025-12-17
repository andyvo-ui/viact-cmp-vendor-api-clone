import { Controller, Post, Body, Req } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ThirdPartyKeyPairsService } from './third-party-key-pairs.service';
import { CreateThirdPartyKeyPairDto } from './dto/create.third-party-key-pair.param.dto';
import {
  ApiSuccessResponseDto,
  ApiErrorResponseDto,
} from 'src/common/dto/api-response.dto';

@ApiTags('Third-Party Key Pairs')
@ApiBearerAuth()
@Controller('third-party-key-pairs')
export class ThirdPartyKeyPairsController {
  constructor(
    private readonly thirdPartyKeyPairsService: ThirdPartyKeyPairsService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create a third-party API key pair with granted permissions',
  })
  @ApiResponse({
    status: 200,
    description: 'API key pair created successfully',
    type: ApiSuccessResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request payload',
    type: ApiErrorResponseDto,
  })
  async createForCurrentUser(
    @Req() req: any,
    @Body() dto: CreateThirdPartyKeyPairDto,
  ) {
    const result = await this.thirdPartyKeyPairsService.createForUser(
      req.user.userId,
      dto,
    );

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }
}


