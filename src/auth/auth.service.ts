import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ThirdPartyKeyPair } from '../database/models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from '../database/models/third-party-granted-permission.model';
import { OAuthAccessToken } from '../database/models/oauth-access-token.model';
import { OAuthRefreshToken } from '../database/models/oauth-refresh-token.model';
import { OAuthAuthorizationCode } from '../database/models/oauth-authorization-code.model';
import { User } from '../database/models/user.model';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(ThirdPartyKeyPair)
    private thirdPartyKeyPairModel: typeof ThirdPartyKeyPair,
    @InjectModel(ThirdPartyGrantedPermission)
    private thirdPartyGrantedPermissionModel: typeof ThirdPartyGrantedPermission,
    @InjectModel(OAuthAccessToken)
    private oauthAccessTokenModel: typeof OAuthAccessToken,
    @InjectModel(OAuthRefreshToken)
    private oauthRefreshTokenModel: typeof OAuthRefreshToken,
    @InjectModel(OAuthAuthorizationCode)
    private oauthAuthorizationCodeModel: typeof OAuthAuthorizationCode,
    @InjectModel(User)
    private userModel: typeof User,
    private configService: ConfigService,
    private jwtService: JwtService,
  ) {}

  async validateClient(clientId: string, clientSecret: string): Promise<any> {
    const client = await this.thirdPartyKeyPairModel.findOne({
      where: {
        clientId,
        clientSecret,
        isActive: true,
      },
      include: [
        {
          model: ThirdPartyGrantedPermission,
          as: 'grantedPermissions',
        },
      ],
    });

    if (!client) {
      return null;
    }

    return {
      id: client.id,
      clientId: client.clientId,
      userId: client.userId,
      permissions: client.grantedPermissions.map((p) => p.permission),
    };
  }

  async validateAccessToken(token: string): Promise<any> {
    const accessToken = await this.oauthAccessTokenModel.findOne({
      where: {
        token,
        expiresAt: {
          [Op.gt]: new Date(),
        },
      },
      include: [
        {
          model: ThirdPartyKeyPair,
          as: 'client',
          include: [
            {
              model: ThirdPartyGrantedPermission,
              as: 'grantedPermissions',
            },
          ],
        },
        {
          model: User,
          as: 'user',
        },
      ],
    });

    if (!accessToken) {
      return null;
    }

    return {
      userId: accessToken.userId,
      clientId: accessToken.clientId,
      permissions: accessToken.client.grantedPermissions.map((p) => p.permission),
      user: accessToken.user,
    };
  }

  async generateTokens(client: any, userId: string) {
    const accessTokenLifetime = this.configService.get<number>(
      'OAUTH_ACCESS_TOKEN_LIFETIME',
      3600,
    );
    const refreshTokenLifetime = this.configService.get<number>('OAUTH_REFRESH_TOKEN_LIFETIME', 86400);

    // Build common JWT payload
    const basePayload = {
      sub: userId,
      clientId: client.id,
      permissions: client.permissions,
    };

    // Generate JWT access and refresh tokens
    const accessToken = await this.jwtService.signAsync(basePayload, {
      expiresIn: accessTokenLifetime,
    });

    const refreshToken = await this.jwtService.signAsync(
      {
        ...basePayload,
        tokenType: 'refresh',
      },
      {
        expiresIn: refreshTokenLifetime,
      },
    );

    const accessTokenExpiresAt = new Date(Date.now() + accessTokenLifetime * 1000);
    const refreshTokenExpiresAt = new Date(Date.now() + refreshTokenLifetime * 1000);

    const scope = client.permissions.join(' ');

    await this.oauthAccessTokenModel.create({
      token: accessToken,
      clientId: client.id,
      userId,
      expiresAt: accessTokenExpiresAt,
      scope,
    });

    await this.oauthRefreshTokenModel.create({
      token: refreshToken,
      clientId: client.id,
      userId,
      expiresAt: refreshTokenExpiresAt,
      scope,
    });

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: accessTokenLifetime,
      refresh_token: refreshToken,
      scope,
    };
  }

  async refreshAccessToken(refreshToken: string) {
    const token = await this.oauthRefreshTokenModel.findOne({
      where: {
        token: refreshToken,
        expiresAt: {
          [Op.gt]: new Date(),
        },
      },
      include: [
        {
          model: ThirdPartyKeyPair,
          as: 'client',
          include: [
            {
              model: ThirdPartyGrantedPermission,
              as: 'grantedPermissions',
            },
          ],
        },
      ],
    });

    if (!token) {
      return null;
    }

    const client = {
      id: token.clientId,
      permissions: token.client.grantedPermissions.map((p) => p.permission),
    };

    return this.generateTokens(client, token.userId);
  }

  async generateAuthorizationCode(
    clientId: string,
    userId: string,
    redirectUri?: string,
    scope?: string,
    codeChallenge?: string,
    codeChallengeMethod?: string,
  ): Promise<string> {
    const authorizationCodeLifetime = this.configService.get<number>(
      'OAUTH_AUTHORIZATION_CODE_LIFETIME',
      600, // 10 minutes default
    );

    // Generate a secure random authorization code
    const code = crypto.randomBytes(32).toString('hex');

    const expiresAt = new Date(Date.now() + authorizationCodeLifetime * 1000);

    await this.oauthAuthorizationCodeModel.create({
      code,
      clientId,
      userId,
      redirectUri,
      scope,
      codeChallenge,
      codeChallengeMethod,
      expiresAt,
      isUsed: false,
    });

    return code;
  }

  async validateClientForAuthorization(clientId: string): Promise<any> {
    const client = await this.thirdPartyKeyPairModel.findOne({
      where: {
        clientId,
        isActive: true,
      },
      include: [
        {
          model: ThirdPartyGrantedPermission,
          as: 'grantedPermissions',
        },
      ],
    });

    if (!client) {
      return null;
    }

    return {
      id: client.id,
      clientId: client.clientId,
      userId: client.userId,
      permissions: client.grantedPermissions.map((p) => p.permission),
    };
  }

  async authorize(
    clientId: string,
    redirectUri: string,
    userId: string,
    scope?: string,
    codeChallenge?: string,
    codeChallengeMethod?: string,
  ): Promise<{ redirectUrl: string }> {
    // Validate client
    const client = await this.validateClientForAuthorization(clientId);
    if (!client) {
      throw new Error('Invalid client_id');
    }

    // If scope is provided, validate it against client permissions
    if (scope) {
      const requestedScopes = scope.split(' ');
      const hasAllScopes = requestedScopes.every((s) => client.permissions.includes(s));
      if (!hasAllScopes) {
        throw new Error('Invalid scope requested');
      }
    }

    // Generate authorization code
    const code = await this.generateAuthorizationCode(
      client.id,
      userId,
      redirectUri,
      scope,
      codeChallenge,
      codeChallengeMethod,
    );

    // Build redirect URL with authorization code
    const redirectUrl = new URL(redirectUri);
    redirectUrl.searchParams.append('code', code);

    return { redirectUrl: redirectUrl.toString() };
  }

  async exchangeAuthorizationCode(
    code: string,
    clientId: string,
    redirectUri?: string,
    codeVerifier?: string,
  ): Promise<any> {
    // Find the authorization code
    const authCode = await this.oauthAuthorizationCodeModel.findOne({
      where: {
        code,
        clientId,
        isUsed: false,
        expiresAt: {
          [Op.gt]: new Date(),
        },
      },
      include: [
        {
          model: ThirdPartyKeyPair,
          as: 'client',
          include: [
            {
              model: ThirdPartyGrantedPermission,
              as: 'grantedPermissions',
            },
          ],
        },
      ],
    });

    if (!authCode) {
      return null;
    }

    // Validate redirect URI if provided
    if (redirectUri && authCode.redirectUri && authCode.redirectUri !== redirectUri) {
      return null;
    }

    // Validate PKCE if code challenge was provided
    if (authCode.codeChallenge) {
      if (!codeVerifier) {
        return null;
      }

      let computedChallenge: string;
      if (authCode.codeChallengeMethod === 'S256') {
        // Compute SHA256 hash and convert to base64url
        const hash = crypto.createHash('sha256').update(codeVerifier).digest('base64');
        // Convert base64 to base64url (replace + with -, / with _, remove padding)
        computedChallenge = hash.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
      } else if (authCode.codeChallengeMethod === 'plain') {
        computedChallenge = codeVerifier;
      } else {
        return null; // Unsupported challenge method
      }

      if (computedChallenge !== authCode.codeChallenge) {
        return null;
      }
    }

    // Mark the code as used
    await authCode.update({ isUsed: true });

    // Generate tokens
    const client = {
      id: authCode.clientId,
      permissions: authCode.client.grantedPermissions.map((p) => p.permission),
    };

    return this.generateTokens(client, authCode.userId);
  }
}


