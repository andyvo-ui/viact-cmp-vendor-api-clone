import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-http-bearer';
import { AuthService } from '../auth.service';

@Injectable()
export class BearerStrategy extends PassportStrategy(Strategy, 'bearer') {
  constructor(private authService: AuthService) {
    super();
  }

  async validate(token: string): Promise<any> {
    const tokenData = await this.authService.validateAccessToken(token);
    if (!tokenData) {
      throw new UnauthorizedException('Invalid or expired token');
    }
    return tokenData;
  }
}


