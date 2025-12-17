import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { User } from 'src/database/models/user.model';
import { Organization } from 'src/database/models/organization.model';
import { RegisterDto } from './dto/register.user.param.dto';
import { LoginDto } from './dto/login.user.param.dto';
import { ApiException } from 'src/common/exceptions/api.exception';
import { RESPONSE_CODES } from 'src/common/constants/response-codes.constant';
import { v4 as uuidv4 } from 'uuid';
import { Sequelize } from 'sequelize-typescript';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
    @InjectModel(Organization)
    private organizationModel: typeof Organization,
    private sequelize: Sequelize,
    @InjectPinoLogger(UsersService.name)
    private readonly logger: PinoLogger,
  ) {}

  async register(registerDto: RegisterDto) {
    this.logger.info({ email: registerDto.email }, 'Starting user registration');

    const existingUser = await this.userModel.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      this.logger.warn(
        { email: registerDto.email },
        'Registration failed: user already exists',
      );
      throw new ApiException(
        RESPONSE_CODES.USER_ALREADY_EXISTS,
        'user already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Check if cicSiteId already exists (if provided)
    if (registerDto.cicSiteId) {
      const existingOrg = await this.organizationModel.findOne({
        where: { cicSiteId: registerDto.cicSiteId },
      });
      if (existingOrg) {
        this.logger.warn(
          { cicSiteId: registerDto.cicSiteId },
          'Registration failed: organization with this CIC Site ID already exists',
        );
        throw new ApiException(
          RESPONSE_CODES.ORGANIZATION_ALREADY_EXISTS,
          `Organization with CIC Site ID ${registerDto.cicSiteId} already exists`,
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    const verificationToken = uuidv4();
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Use transaction to ensure atomicity
    const transaction = await this.sequelize.transaction();

    try {
      // 1. Create organization first
      const organizationSiteId = `ORG-${uuidv4().substring(0, 8).toUpperCase()}`;
      const organization = await this.organizationModel.create(
        {
          siteId: organizationSiteId,
          cicSiteId: registerDto.cicSiteId,
          type: registerDto.organizationType || 1,
          fullName: registerDto.organizationFullName,
          name: registerDto.organizationName,
          nameEn: registerDto.organizationNameEn,
          address: registerDto.organizationAddress,
          longitude: registerDto.organizationLongitude,
          latitude: registerDto.organizationLatitude,
          regionCode: registerDto.organizationRegionCode,
          description: registerDto.organizationDescription,
          enableStatus: true,
          level: 0,
          path: `/${organizationSiteId}/`,
        },
        { transaction },
      );

      this.logger.debug(
        { organizationId: organization.siteId },
        'Organization created',
      );

      // 2. Create user and link to organization
      const user = await this.userModel.create(
        {
          email: registerDto.email,
          password: registerDto.password,
          firstName: registerDto.firstName,
          lastName: registerDto.lastName,
          verificationToken,
          verificationTokenExpiry,
          isVerified: false,
          organizationId: organization.siteId,
        },
        { transaction },
      );

      this.logger.debug({ userId: user.id }, 'User record created');

      // Commit transaction
      await transaction.commit();

      this.logger.info(
        {
          userId: user.id,
          email: user.email,
          organizationId: organization.siteId,
        },
        'User registration completed successfully',
      );

      return {
        userId: user.id,
        email: user.email,
        organizationId: organization.siteId,
        organizationName: organization.fullName,
        cicSiteId: organization.cicSiteId,
        verificationToken,
        message: 'User and organization registered successfully. Please verify your email.',
      };
    } catch (error) {
      await transaction.rollback();
      this.logger.error(
        { err: error, email: registerDto.email },
        'User registration failed',
      );
      throw error;
    }
  }

  async verify(token: string) {
    this.logger.info('Starting email verification');

    const user = await this.userModel.findOne({
      where: {
        verificationToken: token,
      },
    });

    if (!user) {
      this.logger.warn('Email verification failed: invalid token');
      throw new ApiException(
        RESPONSE_CODES.INVALID_VERIFICATION_TOKEN,
        'invalid verification token',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (user.isVerified) {
      this.logger.warn(
        { userId: user.id, email: user.email },
        'Email verification failed: already verified',
      );
      throw new ApiException(
        RESPONSE_CODES.EMAIL_ALREADY_VERIFIED,
        'email already verified',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (user.verificationTokenExpiry && user.verificationTokenExpiry < new Date()) {
      this.logger.warn(
        { userId: user.id, email: user.email },
        'Email verification failed: token expired',
      );
      throw new ApiException(
        RESPONSE_CODES.INVALID_VERIFICATION_TOKEN,
        'verification token expired',
        HttpStatus.BAD_REQUEST,
      );
    }

    user.isVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpiry = null;
    await user.save();

    this.logger.info(
      { userId: user.id, email: user.email },
      'Email verified successfully',
    );

    return {
      message: 'Email verified successfully',
    };
  }

  async login(loginDto: LoginDto) {
    this.logger.info({ email: loginDto.email }, 'User login attempt');

    const user = await this.userModel.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      this.logger.warn({ email: loginDto.email }, 'Login failed: user not found');
      throw new ApiException(
        RESPONSE_CODES.INVALID_CREDENTIALS,
        'invalid credentials',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const isPasswordValid = await user.comparePassword(loginDto.password);
    if (!isPasswordValid) {
      this.logger.warn(
        { userId: user.id, email: loginDto.email },
        'Login failed: invalid password',
      );
      throw new ApiException(
        RESPONSE_CODES.INVALID_CREDENTIALS,
        'invalid credentials',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (!user.isVerified) {
      this.logger.warn(
        { userId: user.id, email: loginDto.email },
        'Login failed: user not verified',
      );
      throw new ApiException(
        RESPONSE_CODES.USER_NOT_VERIFIED,
        'user not verified',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (!user.isActive) {
      this.logger.warn(
        { userId: user.id, email: loginDto.email },
        'Login failed: user account is inactive',
      );
      throw new ApiException(
        RESPONSE_CODES.UNAUTHORIZED,
        'user account is inactive',
        HttpStatus.UNAUTHORIZED,
      );
    }

    this.logger.info(
      { userId: user.id, email: user.email },
      'User logged in successfully',
    );

    return {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  }

  async findById(id: string) {
    this.logger.debug({ userId: id }, 'Finding user by ID');

    const user = await this.userModel.findByPk(id);
    if (!user) {
      this.logger.warn({ userId: id }, 'User not found');
      throw new ApiException(
        RESPONSE_CODES.USER_NOT_FOUND,
        'user not found',
        HttpStatus.NOT_FOUND,
      );
    }

    this.logger.debug({ userId: id }, 'User found');
    return user;
  }
}


