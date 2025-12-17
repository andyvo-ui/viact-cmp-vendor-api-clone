import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { User } from 'src/database/models/user.model';
import { ThirdPartyKeyPair } from 'src/database/models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from 'src/database/models/third-party-granted-permission.model';
import { CreateThirdPartyKeyPairDto } from './dto/create.third-party-key-pair.param.dto';
import { ApiException } from 'src/common/exceptions/api.exception';
import { RESPONSE_CODES } from 'src/common/constants/response-codes.constant';

@Injectable()
export class ThirdPartyKeyPairsService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    @InjectModel(ThirdPartyKeyPair)
    private readonly thirdPartyKeyPairModel: typeof ThirdPartyKeyPair,
    @InjectModel(ThirdPartyGrantedPermission)
    private readonly thirdPartyGrantedPermissionModel: typeof ThirdPartyGrantedPermission,
    private readonly sequelize: Sequelize,
  ) {}

  /**
   * Create a third-party key pair with granted permissions for the given user
   */
  async createForUser(
    userId: string,
    dto: CreateThirdPartyKeyPairDto,
  ): Promise<{
    clientId: string;
    clientSecret: string;
    name?: string;
    description?: string;
    isActive: boolean;
    permissions: string[];
  }> {
    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new ApiException(
        RESPONSE_CODES.USER_NOT_FOUND,
        'user not found',
        HttpStatus.NOT_FOUND,
      );
    }

    if (!dto.permissions || dto.permissions.length === 0) {
      throw new ApiException(
        RESPONSE_CODES.INVALID_PARAMETERS,
        'at least one permission is required',
        HttpStatus.BAD_REQUEST,
      );
    }

    const transaction = await this.sequelize.transaction();

    try {
      const keyPair = await this.thirdPartyKeyPairModel.create(
        {
          userId: user.id,
          name: dto.name || 'API Key',
          description: dto.description,
          isActive: dto.isActive ?? true,
        },
        { transaction },
      );

      await Promise.all(
        dto.permissions.map((permission) =>
          this.thirdPartyGrantedPermissionModel.create(
            {
              thirdPartyKeyPairId: keyPair.id,
              permission,
            },
            { transaction },
          ),
        ),
      );

      await transaction.commit();

      return {
        clientId: keyPair.clientId,
        clientSecret: keyPair.clientSecret,
        name: keyPair.name,
        description: keyPair.description,
        isActive: keyPair.isActive,
        permissions: dto.permissions,
      };
    } catch (error) {
      await transaction.rollback();
      throw new ApiException(
        RESPONSE_CODES.GENERAL_ERROR,
        'failed to create third-party key pair',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}


