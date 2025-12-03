# Contributing Guide

Thank you for considering contributing to the Viact CMP Provider project!

## Development Setup

1. Fork and clone the repository
2. Install pnpm: `corepack enable && corepack prepare pnpm@latest --activate`
3. Install dependencies: `pnpm install`
4. Copy environment file: `cp .development.env.example .development.env`
5. Start development server: `pnpm run start:dev`

## Code Style

This project uses ESLint and Prettier for code formatting.

- Run linter: `pnpm run lint`
- Format code: `pnpm run format`

### Code Conventions

- Use TypeScript for all new code
- Follow NestJS best practices
- Use async/await instead of promises
- Add JSDoc comments for public APIs
- Keep functions small and focused
- Use meaningful variable names

## Project Structure

```
src/
├── auth/              # Authentication & authorization
├── common/            # Shared utilities, guards, filters
├── config/            # Configuration files
├── database/          # Database models and migrations
├── users/             # User management
├── app.module.ts      # Root module
└── main.ts            # Application entry point
```

## Adding New Features

### 1. Create a New Module

```bash
nest g module features/my-feature
nest g controller features/my-feature
nest g service features/my-feature
```

### 2. Define DTOs

Create DTOs in `src/features/my-feature/dto/`:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateMyFeatureDto {
  @ApiProperty({ example: 'example' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
```

### 3. Create Database Model

If needed, create a model in `src/database/models/`:

```typescript
import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'my_features', timestamps: true })
export class MyFeature extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name: string;
}
```

### 4. Implement Service

```typescript
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MyFeature } from '../../database/models/my-feature.model';
import { CreateMyFeatureDto } from './dto/create-my-feature.dto';

@Injectable()
export class MyFeatureService {
  constructor(
    @InjectModel(MyFeature)
    private myFeatureModel: typeof MyFeature,
  ) {}

  async create(dto: CreateMyFeatureDto) {
    return this.myFeatureModel.create(dto);
  }
}
```

### 5. Implement Controller

```typescript
import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { MyFeatureService } from './my-feature.service';
import { CreateMyFeatureDto } from './dto/create-my-feature.dto';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../../common/constants/permissions.constant';

@ApiTags('My Feature')
@ApiBearerAuth()
@Controller('my-feature')
export class MyFeatureController {
  constructor(private readonly myFeatureService: MyFeatureService) {}

  @Post()
  @RequirePermissions(PERMISSIONS.SMARTWATCH.CREATE)
  async create(@Body() dto: CreateMyFeatureDto) {
    return this.myFeatureService.create(dto);
  }
}
```

## Error Handling

Always use the custom `ApiException` for throwing errors:

```typescript
import { ApiException } from '../../common/exceptions/api.exception';
import { RESPONSE_CODES } from '../../common/constants/response-codes.constant';
import { HttpStatus } from '@nestjs/common';

throw new ApiException(
  RESPONSE_CODES.NOT_FOUND,
  'Resource not found',
  HttpStatus.NOT_FOUND,
);
```

## Adding New Response Codes

1. Add code to `src/common/constants/response-codes.constant.ts`:

```typescript
export const RESPONSE_CODES = {
  // ... existing codes
  MY_NEW_ERROR: 10500,
};

export const RESPONSE_MESSAGES = {
  // ... existing messages
  [RESPONSE_CODES.MY_NEW_ERROR]: 'my new error message',
};
```

## Adding New Permissions

1. Add permission to `src/common/constants/permissions.constant.ts`:

```typescript
export const PERMISSIONS = {
  // ... existing permissions
  MY_RESOURCE: {
    READ: 'my-resource:read',
    CREATE: 'my-resource:create',
    UPDATE: 'my-resource:update',
    DELETE: 'my-resource:delete',
  },
};
```

2. Use in controllers:

```typescript
@RequirePermissions(PERMISSIONS.MY_RESOURCE.READ)
@Get()
async findAll() {
  // ...
}
```

## Testing

### Unit Tests

Create tests alongside your code:

```typescript
// my-feature.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { MyFeatureService } from './my-feature.service';

describe('MyFeatureService', () => {
  let service: MyFeatureService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MyFeatureService],
    }).compile();

    service = module.get<MyFeatureService>(MyFeatureService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

Run tests:
```bash
npm run test
```

### E2E Tests

Create E2E tests in `test/`:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('MyFeatureController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/my-feature (POST)', () => {
    return request(app.getHttpServer())
      .post('/my-feature')
      .send({ name: 'test' })
      .expect(201);
  });
});
```

## Documentation

- Update Swagger documentation with `@ApiTags`, `@ApiOperation`, `@ApiResponse`
- Update README.md if adding major features
- Add examples to API_EXAMPLES.md
- Update SETUP.md if changing setup process

## Commit Messages

Follow conventional commits:

- `feat: add new feature`
- `fix: fix bug`
- `docs: update documentation`
- `style: format code`
- `refactor: refactor code`
- `test: add tests`
- `chore: update dependencies`

## Pull Request Process

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes
3. Run tests: `pnpm run test`
4. Run linter: `pnpm run lint`
5. Format code: `pnpm run format`
6. Commit changes with conventional commit message
7. Push to your fork
8. Create a pull request

## Code Review

All pull requests require review before merging. Reviewers will check:

- Code quality and style
- Test coverage
- Documentation
- Performance implications
- Security considerations

## Questions?

If you have questions, please open an issue or contact the maintainers.

Thank you for contributing!


