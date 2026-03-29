# ECMP → CMP Full Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port all missing ECMP API endpoints into viact-cmp-vendor-api so the ECMP UI (viact-app) works fully against CMP without touching frontend code.

**Architecture:** Each task adds or extends a NestJS module in `src/modules/`. All controllers use `@UseGuards(UmsAuthGuard)` and `@RawResponse()`. New Sequelize models get added to `src/database/models/` and registered in `src/database/database.module.ts` and the relevant module. DB_SYNC=true in dev means tables auto-create.

**Tech Stack:** NestJS, Sequelize-TypeScript, MySQL, TypeScript. Auth via `UmsAuthGuard` (JWT from UMS). `AuthUser` type from `src/auth/guards/permission.guard.ts`.

**Source of truth for ECMP logic:** `/home/shen-long/Workspace/viAct/viact-backend-nestjs/src/`

**Key pattern** (copy this for every new controller):
```typescript
@RawResponse()
@Controller('route-name')
@UseGuards(UmsAuthGuard)
export class MyController {
  @Get()
  async findAll(@AuthUser() user: AuthUserType) {
    // user.siteId = company_code, user.role, user.sub, user.username
  }
}
```

---

## Task 1: Monitors — Add POST / PUT / DELETE

**Problem:** `monitors.controller.ts` only has GET. AdminWork calls POST/PUT to create/update monitors.

**Files:**
- Modify: `src/modules/monitors/monitors.controller.ts`
- Modify: `src/modules/monitors/monitors.service.ts`

- [ ] **Step 1:** Add `create`, `update`, `remove` methods to `MonitorsService`:

```typescript
// In monitors.service.ts — add these methods:

async create(siteId: string, body: any): Promise<Monitor> {
  return this.monitorModel.create({ ...body, siteId });
}

async update(id: string, siteId: string, body: any): Promise<Monitor> {
  await this.monitorModel.update(body, { where: { id, siteId } });
  const updated = await this.monitorModel.findOne({ where: { id, siteId } });
  if (!updated) throw new NotFoundException(`Monitor ${id} not found`);
  return updated;
}

async remove(id: string, siteId: string): Promise<void> {
  const count = await this.monitorModel.destroy({ where: { id, siteId } });
  if (!count) throw new NotFoundException(`Monitor ${id} not found`);
}
```

- [ ] **Step 2:** Add POST/PUT/DELETE to `monitors.controller.ts`:

```typescript
// Add these imports at top:
import { Post, Put, Delete, Body, HttpCode, HttpStatus } from '@nestjs/common';

// Add after the existing GET :id handler:

@Post()
async create(@AuthUser() user: AuthUserType, @Body() body: any) {
  return this.monitorsService.create(user.siteId, body);
}

@Put(':id')
async update(
  @AuthUser() user: AuthUserType,
  @Param('id') id: string,
  @Body() body: any,
) {
  return this.monitorsService.update(id, user.siteId, body);
}

@Delete(':id')
@HttpCode(HttpStatus.NO_CONTENT)
async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
  await this.monitorsService.remove(id, user.siteId);
}
```

- [ ] **Step 3:** Restart CMP server and test:
```bash
# Create monitor
curl -X POST http://localhost:3000/api/monitor \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Cam","type":"camera"}'
# Expected: 201 with monitor object

# Update
curl -X PUT http://localhost:3000/api/monitor/<id> \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Cam"}'
# Expected: 200 with updated monitor

# Delete
curl -X DELETE http://localhost:3000/api/monitor/<id> \
  -H "Authorization: Bearer <token>"
# Expected: 204
```

- [ ] **Step 4:** Commit:
```bash
git add src/modules/monitors/monitors.controller.ts src/modules/monitors/monitors.service.ts
git commit -m "feat(monitors): add POST/PUT/DELETE CRUD endpoints"
```

---

## Task 2: Dashboard — Add PUT detection-status endpoint

**Problem:** FE calls `PUT /api/dashboard/detection-status/:approved` to bulk-update detections. CMP dashboard only has GET.

**Files:**
- Modify: `src/modules/dashboard/dashboard.controller.ts`
- Modify: `src/modules/dashboard/dashboard.service.ts`

- [ ] **Step 1:** Add `updateDetectionStatus` to `DashboardService`:

```typescript
// Add to dashboard.service.ts:
// Add Detection import at top: import { Detection } from 'src/database/models/detection.model';
// Add to constructor: @InjectModel(Detection) private detectionModel: typeof Detection (already there)

async updateDetectionStatus(
  siteId: string,
  approved: string,
  body: {
    ids?: string[];
    approved_by?: string;
    reason?: string;
  },
): Promise<{ updated: number }> {
  // Get monitor IDs for this site
  const monitors = await this.monitorModel.findAll({
    where: { siteId },
    attributes: ['id'],
  });
  const monitorIds = monitors.map((m) => m.id);

  const where: any = {
    monitor_id: { [Op.in]: monitorIds },
  };
  if (body.ids?.length) {
    where.id = { [Op.in]: body.ids };
  }

  const [count] = await this.detectionModel.update(
    {
      approved,
      approved_by: body.approved_by,
      reason: body.reason,
    },
    { where },
  );
  return { updated: count };
}
```

- [ ] **Step 2:** Add PUT route to `DashboardController`:

```typescript
// Add to dashboard.controller.ts imports: Put, Param, Body
// Add after existing @Get handler:

@Put('detection-status/:approved')
async updateDetectionStatus(
  @AuthUser() user: AuthUserType,
  @Param('approved') approved: string,
  @Body() body: { ids?: string[]; approved_by?: string; reason?: string },
) {
  return this.dashboardService.updateDetectionStatus(user.siteId, approved, body);
}
```

- [ ] **Step 3:** Test:
```bash
curl -X PUT http://localhost:3000/api/dashboard/detection-status/yes \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"ids":["id1","id2"],"approved_by":"admin"}'
# Expected: {"updated": 2}
```

- [ ] **Step 4:** Commit:
```bash
git add src/modules/dashboard/dashboard.controller.ts src/modules/dashboard/dashboard.service.ts
git commit -m "feat(dashboard): add PUT detection-status endpoint"
```

---

## Task 3: Monitors Layouts

**Problem:** FE calls `POST /api/monitors/layouts` and `GET /api/monitors/layouts-configurations/all`. These store camera layout configs per user/company.

**Files:**
- Create: `src/database/models/monitor-layout.model.ts`
- Modify: `src/database/database.module.ts`
- Create: `src/modules/monitors/dto/create-layout.dto.ts`
- Modify: `src/modules/monitors/monitors.controller.ts`
- Modify: `src/modules/monitors/monitors.service.ts`
- Modify: `src/modules/monitors/monitors.module.ts`

- [ ] **Step 1:** Create `MonitorLayout` Sequelize model:

```typescript
// src/database/models/monitor-layout.model.ts
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'monitor_layouts', timestamps: true, underscored: true })
export class MonitorLayout extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.STRING })
  username: string;

  @Column({ type: DataType.STRING })
  layout_name: string;

  @Column({
    type: DataType.TEXT,
    get() { const v = this.getDataValue('layout_data'); return v ? JSON.parse(v) : null; },
    set(v: any) { this.setDataValue('layout_data', JSON.stringify(v)); },
  })
  layout_data: any;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  is_default: boolean;
}
```

- [ ] **Step 2:** Register in `database.module.ts` — add `MonitorLayout` to the models array:
```typescript
// In src/database/database.module.ts:
import { MonitorLayout } from './models/monitor-layout.model';
// Add MonitorLayout to the models array inside SequelizeModule.forRootAsync
```

- [ ] **Step 3:** Add layout methods to `MonitorsService`:

```typescript
// Add to monitors.service.ts:
// Add MonitorLayout import and inject in constructor

async saveLayout(siteId: string, username: string, body: any): Promise<MonitorLayout> {
  const existing = await this.monitorLayoutModel.findOne({
    where: { company_code: siteId, username, layout_name: body.layout_name ?? 'default' },
  });
  if (existing) {
    await existing.update({ layout_data: body.layout_data ?? body, is_default: body.is_default ?? false });
    return existing;
  }
  return this.monitorLayoutModel.create({
    company_code: siteId,
    username,
    layout_name: body.layout_name ?? 'default',
    layout_data: body.layout_data ?? body,
    is_default: body.is_default ?? false,
  });
}

async getLayoutConfigurations(siteId: string): Promise<MonitorLayout[]> {
  return this.monitorLayoutModel.findAll({ where: { company_code: siteId } });
}
```

- [ ] **Step 4:** Add endpoints to `MonitorsController`:

```typescript
// Note: route is 'monitors/layouts' not 'monitor/layouts'
// Add a separate controller path or use @Post('layouts') within existing 'monitor' controller

// In monitors.controller.ts — add:
@Post('layouts')
async saveLayout(@AuthUser() user: AuthUserType, @Body() body: any) {
  return this.monitorsService.saveLayout(user.siteId, user.username, body);
}

@Get('layouts-configurations/all')
async getLayoutConfigurations(@AuthUser() user: AuthUserType) {
  return this.monitorsService.getLayoutConfigurations(user.siteId);
}
```

Note: FE calls `/api/monitors/layouts` (plural), but existing controller is `/api/monitor` (singular). Add a second controller for `monitors`:

```typescript
// src/modules/monitors/monitors-layouts.controller.ts
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { MonitorsService } from './monitors.service';

@RawResponse()
@Controller('monitors')
@UseGuards(UmsAuthGuard)
export class MonitorsLayoutsController {
  constructor(private readonly monitorsService: MonitorsService) {}

  @Post('layouts')
  async saveLayout(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.monitorsService.saveLayout(user.siteId, user.username, body);
  }

  @Get('layouts-configurations/all')
  async getAll(@AuthUser() user: AuthUserType) {
    return this.monitorsService.getLayoutConfigurations(user.siteId);
  }
}
```

Register `MonitorsLayoutsController` in `monitors.module.ts`.

- [ ] **Step 5:** Update `monitors.module.ts` to inject `MonitorLayout`:

```typescript
import { MonitorLayout } from '../../database/models/monitor-layout.model';
// Add to SequelizeModule.forFeature: [Monitor, MonitorLayout]
// Add MonitorsLayoutsController to controllers array
```

- [ ] **Step 6:** Test:
```bash
curl -X POST http://localhost:3000/api/monitors/layouts \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"layout_name":"main","layout_data":{"cols":3}}'
# Expected: 201 with layout object

curl http://localhost:3000/api/monitors/layouts-configurations/all \
  -H "Authorization: Bearer <token>"
# Expected: array of layouts
```

- [ ] **Step 7:** Commit:
```bash
git add src/database/models/monitor-layout.model.ts \
        src/database/database.module.ts \
        src/modules/monitors/
git commit -m "feat(monitors): add layouts save/list endpoints"
```

---

## Task 4: Companies-Monitors-Engines (CME)

**Problem:** AdminWork calls `GET /api/companies-monitors-engines/infos/:company_code`, `POST /api/companies-monitors-engines`, `PUT /api/companies-monitors-engines/:id` to manage which engines are linked to which monitors per company.

**Files:**
- Create: `src/database/models/companies-monitors-engines.model.ts`
- Modify: `src/database/database.module.ts`
- Create: `src/modules/companies-monitors-engines/cme.controller.ts`
- Create: `src/modules/companies-monitors-engines/cme.service.ts`
- Create: `src/modules/companies-monitors-engines/cme.module.ts`
- Modify: `src/app.module.ts`

- [ ] **Step 1:** Create Sequelize model:

```typescript
// src/database/models/companies-monitors-engines.model.ts
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'companies_monitors_engines', timestamps: true, underscored: true })
export class CompaniesMonitorsEngines extends Model {
  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  company_code: string;

  @Column({
    type: DataType.TEXT,
    get() { const v = this.getDataValue('monitors'); return v ? JSON.parse(v) : []; },
    set(v: any) { this.setDataValue('monitors', JSON.stringify(v)); },
  })
  monitors: any[];

  @Column({
    type: DataType.TEXT,
    get() { const v = this.getDataValue('engines'); return v ? JSON.parse(v) : []; },
    set(v: any) { this.setDataValue('engines', JSON.stringify(v)); },
  })
  engines: any[];

  @Column({ type: DataType.TEXT })
  metadata: string;
}
```

- [ ] **Step 2:** Register in `database.module.ts` — add `CompaniesMonitorsEngines` to models array.

- [ ] **Step 3:** Create `CmeService`:

```typescript
// src/modules/companies-monitors-engines/cme.service.ts
import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CompaniesMonitorsEngines } from 'src/database/models/companies-monitors-engines.model';

@Injectable()
export class CmeService {
  constructor(
    @InjectModel(CompaniesMonitorsEngines)
    private readonly cmeModel: typeof CompaniesMonitorsEngines,
  ) {}

  findByCompanyCode(company_code: string) {
    return this.cmeModel.findOne({ where: { company_code } });
  }

  findById(id: string) {
    return this.cmeModel.findByPk(id);
  }

  create(data: any) {
    return this.cmeModel.create(data);
  }

  async update(id: string, data: any) {
    const [count] = await this.cmeModel.update(data, { where: { id } });
    if (!count) throw new InternalServerErrorException('Update CME failed');
    return this.cmeModel.findByPk(id);
  }
}
```

- [ ] **Step 4:** Create `CmeController`:

```typescript
// src/modules/companies-monitors-engines/cme.controller.ts
import { Body, Controller, Get, NotFoundException, NotAcceptableException, Param, Post, Put, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { CmeService } from './cme.service';
import { MonitorsService } from '../monitors/monitors.service';
import { EnginesService } from '../engines/engines.service';

@RawResponse()
@Controller('companies-monitors-engines')
@UseGuards(UmsAuthGuard)
export class CmeController {
  constructor(
    private readonly cmeService: CmeService,
    private readonly monitorsService: MonitorsService,
    private readonly enginesService: EnginesService,
  ) {}

  @Get('infos/:company_code')
  async getCMEInfos(@Param('company_code') company_code: string) {
    const [monitors, cme] = await Promise.all([
      this.monitorsService.findAll(company_code, {}),
      this.cmeService.findByCompanyCode(company_code),
    ]);
    const detailedMonitors = await Promise.all(
      monitors.map(async (monitor) => {
        const m = monitor.toJSON() as any;
        if (m.engines?.length) {
          m.engines = await this.enginesService.getAll({ siteId: company_code });
        }
        return m;
      }),
    );
    return { monitors: detailedMonitors, companies_monitors_engines: cme || {} };
  }

  @Post()
  async create(@Body() body: any) {
    const existing = await this.cmeService.findByCompanyCode(body.company_code);
    if (existing) throw new NotAcceptableException('CME already exists for this company');
    return this.cmeService.create(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    const cme = await this.cmeService.findById(id);
    if (!cme) throw new NotFoundException('CME not found');
    return this.cmeService.update(id, body);
  }
}
```

- [ ] **Step 5:** Create `cme.module.ts`:

```typescript
// src/modules/companies-monitors-engines/cme.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { CompaniesMonitorsEngines } from 'src/database/models/companies-monitors-engines.model';
import { CmeController } from './cme.controller';
import { CmeService } from './cme.service';
import { MonitorsModule } from '../monitors/monitors.module';
import { EnginesModule } from '../engines/engines.module';

@Module({
  imports: [
    AuthModule,
    SequelizeModule.forFeature([CompaniesMonitorsEngines]),
    MonitorsModule,
    EnginesModule,
  ],
  controllers: [CmeController],
  providers: [CmeService],
})
export class CmeModule {}
```

- [ ] **Step 6:** Import `CmeModule` in `src/app.module.ts` (add to imports array).

- [ ] **Step 7:** Test:
```bash
curl http://localhost:3000/api/companies-monitors-engines/infos/your_company_code \
  -H "Authorization: Bearer <token>"
# Expected: { monitors: [...], companies_monitors_engines: {...} }
```

- [ ] **Step 8:** Commit:
```bash
git add src/database/models/companies-monitors-engines.model.ts \
        src/database/database.module.ts \
        src/modules/companies-monitors-engines/ \
        src/app.module.ts
git commit -m "feat(cme): add companies-monitors-engines module"
```

---

## Task 5: Stats Module — Key Endpoints

**Problem:** FE calls 6 stats endpoints that don't exist in CMP. Implement using existing Detection, Monitor, Engine models.

**Files:**
- Create: `src/modules/stats/stats.controller.ts`
- Create: `src/modules/stats/stats.service.ts`
- Create: `src/modules/stats/stats.module.ts`
- Modify: `src/app.module.ts`

- [ ] **Step 1:** Create `StatsService` with the 6 key methods:

```typescript
// src/modules/stats/stats.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, fn, col, literal } from 'sequelize';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { Engine } from 'src/database/models/engine.model';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Monitor) private monitorModel: typeof Monitor,
    @InjectModel(Detection) private detectionModel: typeof Detection,
    @InjectModel(Engine) private engineModel: typeof Engine,
  ) {}

  async getMonitorStatusCount(siteId: string) {
    const monitors = await this.monitorModel.findAll({ where: { siteId } });
    const result: Record<string, number> = {};
    for (const m of monitors) {
      const status = (m as any).status || 'unknown';
      result[status] = (result[status] || 0) + 1;
    }
    return { total: monitors.length, by_status: result };
  }

  async getIotConnectionStatusCount(siteId: string) {
    // Monitors represent IoT devices in CMP context
    return this.getMonitorStatusCount(siteId);
  }

  async getAlertsTrendSummaryAll(
    siteId: string,
    from?: string,
    to?: string,
    timezone = 'Asia/Hong_Kong',
  ) {
    const monitors = await this.monitorModel.findAll({
      where: { siteId },
      attributes: ['id'],
    });
    const monitorIds = monitors.map((m) => m.id);
    const where: any = {
      alert: true,
      monitor_id: { [Op.in]: monitorIds },
    };
    if (from) {
      where.timestamp = {
        [Op.gte]: new Date(from),
        ...(to ? { [Op.lte]: new Date(to) } : {}),
      };
    }
    const total = await this.detectionModel.count({ where });
    const approved = await this.detectionModel.count({ where: { ...where, approved: 'yes' } });
    const pending = await this.detectionModel.count({ where: { ...where, approved: 'no' } });
    const rejected = await this.detectionModel.count({ where: { ...where, approved: 'rejected' } });
    return { total, approved, pending, rejected };
  }

  async getOverview(siteId: string) {
    const monitors = await this.monitorModel.findAll({
      where: { siteId },
      attributes: ['id'],
    });
    const monitorIds = monitors.map((m) => m.id);
    const [totalDetections, pendingDetections, approvedDetections] = await Promise.all([
      this.detectionModel.count({ where: { monitor_id: { [Op.in]: monitorIds }, alert: true } }),
      this.detectionModel.count({ where: { monitor_id: { [Op.in]: monitorIds }, alert: true, approved: 'no' } }),
      this.detectionModel.count({ where: { monitor_id: { [Op.in]: monitorIds }, alert: true, approved: 'yes' } }),
    ]);
    return {
      total_monitors: monitors.length,
      total_detections: totalDetections,
      pending_detections: pendingDetections,
      approved_detections: approvedDetections,
    };
  }

  async getEventsTelegram(
    siteId: string,
    from?: string,
    to?: string,
    page = 1,
    limit = 20,
  ) {
    const monitors = await this.monitorModel.findAll({
      where: { siteId },
      attributes: ['id', 'name'],
    });
    const monitorIds = monitors.map((m) => m.id);
    const where: any = {
      alert: true,
      monitor_id: { [Op.in]: monitorIds },
    };
    if (from) where.timestamp = { [Op.gte]: new Date(from), ...(to ? { [Op.lte]: new Date(to) } : {}) };
    const { rows, count } = await this.detectionModel.findAndCountAll({
      where,
      order: [['timestamp', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });
    return { total: count, data: rows, page };
  }

  async getPermitTelegramEvents(siteId: string, from?: string, to?: string) {
    // Placeholder — permit module not yet migrated; return empty
    return { total: 0, data: [] };
  }

  async getSmartLockTelegramEvents(siteId: string, from?: string, to?: string) {
    // Placeholder — smart lock stats; return empty until lock-key module is extended
    return { total: 0, data: [] };
  }
}
```

- [ ] **Step 2:** Create `StatsController`:

```typescript
// src/modules/stats/stats.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { StatsService } from './stats.service';

@RawResponse()
@Controller('stats')
@UseGuards(UmsAuthGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('monitor-status-count')
  getMonitorStatusCount(@AuthUser() user: AuthUserType) {
    return this.statsService.getMonitorStatusCount(user.siteId);
  }

  @Get('iot-connection-status-count')
  getIotConnectionStatusCount(@AuthUser() user: AuthUserType) {
    return this.statsService.getIotConnectionStatusCount(user.siteId);
  }

  @Get('alerts-trend/summary/all')
  getAlertsTrendSummaryAll(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('timezone') timezone?: string,
  ) {
    return this.statsService.getAlertsTrendSummaryAll(user.siteId, from, to, timezone);
  }

  @Get('overview')
  getOverview(@AuthUser() user: AuthUserType) {
    return this.statsService.getOverview(user.siteId);
  }

  @Get('events/telegram')
  getEventsTelegram(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.statsService.getEventsTelegram(
      user.siteId, from, to,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('events/permit/telegram')
  getPermitTelegramEvents(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.statsService.getPermitTelegramEvents(user.siteId, from, to);
  }

  @Get('events/smart-lock/telegram')
  getSmartLockTelegramEvents(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.statsService.getSmartLockTelegramEvents(user.siteId, from, to);
  }
}
```

- [ ] **Step 3:** Create `stats.module.ts`:

```typescript
// src/modules/stats/stats.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { Engine } from 'src/database/models/engine.model';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Monitor, Detection, Engine])],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
```

- [ ] **Step 4:** Add `StatsModule` to `app.module.ts` imports.

- [ ] **Step 5:** Test:
```bash
curl http://localhost:3000/api/stats/monitor-status-count -H "Authorization: Bearer <token>"
curl http://localhost:3000/api/stats/overview -H "Authorization: Bearer <token>"
curl http://localhost:3000/api/stats/alerts-trend/summary/all -H "Authorization: Bearer <token>"
# All should return JSON objects, not 404
```

- [ ] **Step 6:** Commit:
```bash
git add src/modules/stats/ src/app.module.ts
git commit -m "feat(stats): add key stats endpoints for FE dashboard"
```

---

## Task 6: File Upload Endpoint

**Problem:** FE calls `POST /api/file-upload` and `POST /api/v2/file-upload` for general file uploads (DWSS, ForgeViewer).

**Note:** CMP's `.development.env` has no S3 config. For now, return a mock URL that works locally or integrate with the configured S3 bucket. Check `.env` for `AWS_*` vars.

**Files:**
- Create: `src/modules/file-upload/file-upload.controller.ts`
- Create: `src/modules/file-upload/file-upload.module.ts`
- Modify: `src/app.module.ts`

- [ ] **Step 1:** Check `.development.env` for S3 credentials. If `AWS_ACCESS_KEY_ID` is missing, implement a local filesystem fallback with a public URL.

- [ ] **Step 2:** Create controller:

```typescript
// src/modules/file-upload/file-upload.controller.ts
import {
  Controller, Post, UploadedFile, UseGuards, UseInterceptors, Version,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';

@RawResponse()
@Controller()
@UseGuards(UmsAuthGuard)
export class FileUploadController {
  constructor(private configService: ConfigService) {}

  private async uploadToS3OrLocal(file: Express.Multer.File): Promise<string> {
    const s3Bucket = this.configService.get<string>('AWS_S3_BUCKET');
    if (s3Bucket) {
      // TODO: integrate aws-sdk S3 upload when bucket is configured
      throw new Error('S3 upload not yet configured');
    }
    // Local fallback: save to /tmp and return a path
    const filename = `${uuidv4()}${path.extname(file.originalname)}`;
    const uploadPath = path.join('/tmp', filename);
    fs.writeFileSync(uploadPath, file.buffer);
    return `/uploads/${filename}`;
  }

  @Post('file-upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new Error('No file provided');
    const url = await this.uploadToS3OrLocal(file);
    return { url, filename: file.originalname, size: file.size };
  }

  @Post('v2/file-upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFileV2(@UploadedFile() file: Express.Multer.File) {
    return this.uploadFile(file);
  }
}
```

- [ ] **Step 3:** Create `file-upload.module.ts`:

```typescript
// src/modules/file-upload/file-upload.module.ts
import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { FileUploadController } from './file-upload.controller';

@Module({
  imports: [AuthModule],
  controllers: [FileUploadController],
})
export class FileUploadModule {}
```

- [ ] **Step 4:** Add `FileUploadModule` to `app.module.ts`.

Also ensure `@nestjs/platform-express` and `multer` are installed (they should be already):
```bash
cd /home/shen-long/Workspace/viAct/viact-cmp-vendor-api
npm list @nestjs/platform-express multer
```

- [ ] **Step 5:** Test:
```bash
curl -X POST http://localhost:3000/api/file-upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@/path/to/test.jpg"
# Expected: { url: "/uploads/...", filename: "test.jpg", size: 1234 }
```

- [ ] **Step 6:** Commit:
```bash
git add src/modules/file-upload/ src/app.module.ts
git commit -m "feat(file-upload): add POST /file-upload and /v2/file-upload endpoints"
```

---

## Task 7: User Preferences Module

**Problem:** FE calls `GET /api/userpreference` and `POST /api/userpreference/settings/map/map_filter_marker` to store user-specific UI preferences (map filters, home card layout).

**Files:**
- Create: `src/database/models/user-setting.model.ts`
- Modify: `src/database/database.module.ts`
- Create: `src/modules/userpreference/userpreference.controller.ts`
- Create: `src/modules/userpreference/userpreference.service.ts`
- Create: `src/modules/userpreference/userpreference.module.ts`
- Modify: `src/app.module.ts`

- [ ] **Step 1:** Create `UserSetting` Sequelize model:

```typescript
// src/database/models/user-setting.model.ts
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'user_settings', timestamps: true, underscored: true })
export class UserSetting extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  user_id: string;

  @Column({ type: DataType.STRING })
  scope: string;  // e.g. 'map', 'task'

  @Column({ type: DataType.STRING })
  type: string;   // e.g. 'map_filter_marker', 'last_board_id'

  @Column({ type: DataType.TEXT })
  data: string;   // JSON string
}
```

- [ ] **Step 2:** Register `UserSetting` in `database.module.ts`.

- [ ] **Step 3:** Create `UserPreferenceService`:

```typescript
// src/modules/userpreference/userpreference.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { UserSetting } from 'src/database/models/user-setting.model';

const VALID_SCOPES = ['map', 'task'];
const VALID_TYPES = ['map_filter_marker', 'last_board_id'];

@Injectable()
export class UserPreferenceService {
  constructor(
    @InjectModel(UserSetting) private userSettingModel: typeof UserSetting,
  ) {}

  async getUserSettings(userId: string, scope?: string, type?: string) {
    return this.userSettingModel.findAll({
      where: {
        user_id: userId,
        ...(scope ? { scope } : {}),
        ...(type ? { type } : {}),
      },
    });
  }

  async upsertUserSetting(
    userId: string,
    scope: string,
    type: string,
    data: any,
  ) {
    const existing = await this.userSettingModel.findOne({
      where: { user_id: userId, scope, type },
    });
    const dataStr = JSON.stringify(data);
    if (existing) {
      await existing.update({ data: dataStr });
      return existing;
    }
    return this.userSettingModel.create({ user_id: userId, scope, type, data: dataStr });
  }

  // Legacy home card support (maps to user_settings with scope='home')
  async getHomeCard(userId: string) {
    const settings = await this.userSettingModel.findAll({
      where: { user_id: userId, scope: 'home' },
    });
    if (!settings.length) return null;
    try { return JSON.parse(settings[0].data); } catch { return null; }
  }

  async upsertHomeCard(userId: string, body: any) {
    return this.upsertUserSetting(userId, 'home', 'home_card', body);
  }
}
```

- [ ] **Step 4:** Create `UserPreferenceController`:

```typescript
// src/modules/userpreference/userpreference.controller.ts
import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { UserPreferenceService } from './userpreference.service';

@RawResponse()
@Controller('userpreference')
@UseGuards(UmsAuthGuard)
export class UserPreferenceController {
  constructor(private readonly service: UserPreferenceService) {}

  @Get()
  getHomeCard(@AuthUser() user: AuthUserType) {
    return this.service.getHomeCard(user.sub);
  }

  @Post()
  upsertHomeCard(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.service.upsertHomeCard(user.sub, body);
  }

  @Get('settings')
  getSettings(
    @AuthUser() user: AuthUserType,
    @Query('scope') scope?: string,
    @Query('type') type?: string,
  ) {
    return this.service.getUserSettings(user.sub, scope, type);
  }

  @Post('settings/:scope/:type')
  upsertSetting(
    @AuthUser() user: AuthUserType,
    @Param('scope') scope: string,
    @Param('type') type: string,
    @Body() body: any,
  ) {
    return this.service.upsertUserSetting(user.sub, scope, type, body);
  }
}
```

- [ ] **Step 5:** Create `userpreference.module.ts`:

```typescript
// src/modules/userpreference/userpreference.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { UserSetting } from 'src/database/models/user-setting.model';
import { UserPreferenceController } from './userpreference.controller';
import { UserPreferenceService } from './userpreference.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([UserSetting])],
  controllers: [UserPreferenceController],
  providers: [UserPreferenceService],
})
export class UserPreferenceModule {}
```

- [ ] **Step 6:** Add `UserPreferenceModule` to `app.module.ts`.

- [ ] **Step 7:** Test:
```bash
curl http://localhost:3000/api/userpreference \
  -H "Authorization: Bearer <token>"
# Expected: null or object

curl -X POST http://localhost:3000/api/userpreference/settings/map/map_filter_marker \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"filters":["safety_helmet"]}'
# Expected: UserSetting object
```

- [ ] **Step 8:** Commit:
```bash
git add src/database/models/user-setting.model.ts \
        src/database/database.module.ts \
        src/modules/userpreference/ \
        src/app.module.ts
git commit -m "feat(userpreference): add user preference settings endpoints"
```

---

## Task 8: Forge Model Module

**Problem:** FE calls multiple `/api/forge-model` endpoints for BIM file management (SmartEye, ForgeViewer, ForgeFile, DWSS).

**Files:**
- Create: `src/database/models/forge-model.model.ts`
- Modify: `src/database/database.module.ts`
- Create: `src/modules/forge-model/forge-model.controller.ts`
- Create: `src/modules/forge-model/forge-model.service.ts`
- Create: `src/modules/forge-model/forge-model.module.ts`
- Modify: `src/app.module.ts`

- [ ] **Step 1:** Create `ForgeModel` Sequelize model:

```typescript
// src/database/models/forge-model.model.ts
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'forge_models', timestamps: true, underscored: true })
export class ForgeModel extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.STRING })
  name: string;

  @Column({ type: DataType.STRING })
  device_id: string;

  @Column({ type: DataType.STRING })
  file_url: string;

  @Column({ type: DataType.STRING, defaultValue: 'pending' })
  status: string;  // pending | processing | done | failed

  @Column({ type: DataType.STRING })
  urn: string;     // Autodesk Forge URN

  @Column({ type: DataType.TEXT })
  metadata: string;
}
```

- [ ] **Step 2:** Register `ForgeModel` in `database.module.ts`.

- [ ] **Step 3:** Create `ForgeModelService`:

```typescript
// src/modules/forge-model/forge-model.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { ForgeModel } from 'src/database/models/forge-model.model';

@Injectable()
export class ForgeModelService {
  constructor(
    @InjectModel(ForgeModel) private forgeModelModel: typeof ForgeModel,
  ) {}

  findAll(companyCode: string, deviceId?: string) {
    const where: any = { company_code: companyCode };
    if (deviceId) where.device_id = deviceId;
    return this.forgeModelModel.findAll({ where, order: [['created_at', 'DESC']] });
  }

  async findOne(id: string, companyCode: string) {
    const model = await this.forgeModelModel.findOne({ where: { id, company_code: companyCode } });
    if (!model) throw new NotFoundException(`Forge model ${id} not found`);
    return model;
  }

  getUploadStatus(companyCode: string) {
    return this.forgeModelModel.findAll({
      where: { company_code: companyCode, status: { [Op.in]: ['pending', 'processing'] } },
    });
  }

  create(companyCode: string, body: any) {
    return this.forgeModelModel.create({ ...body, company_code: companyCode, status: 'pending' });
  }

  async update(id: string, companyCode: string, body: any) {
    await this.forgeModelModel.update(body, { where: { id, company_code: companyCode } });
    return this.findOne(id, companyCode);
  }

  async remove(id: string, companyCode: string) {
    const count = await this.forgeModelModel.destroy({ where: { id, company_code: companyCode } });
    if (!count) throw new NotFoundException(`Forge model ${id} not found`);
  }

  async handleUpload(id: string, companyCode: string, file: Express.Multer.File) {
    // Store file URL; actual conversion to Forge format is async
    const fileUrl = `/uploads/forge/${id}/${file.originalname}`;
    await this.forgeModelModel.update(
      { file_url: fileUrl, status: 'processing' },
      { where: { id, company_code: companyCode } },
    );
    return { id, file_url: fileUrl, status: 'processing' };
  }
}
```

- [ ] **Step 4:** Create `ForgeModelController`:

```typescript
// src/modules/forge-model/forge-model.controller.ts
import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Param, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { ForgeModelService } from './forge-model.service';

@RawResponse()
@Controller('forge-model')
@UseGuards(UmsAuthGuard)
export class ForgeModelController {
  constructor(private readonly forgeModelService: ForgeModelService) {}

  @Get()
  findAll(
    @AuthUser() user: AuthUserType,
    @Query('device_id') deviceId?: string,
  ) {
    return this.forgeModelService.findAll(user.siteId, deviceId);
  }

  @Get('upload-status')
  getUploadStatus(@AuthUser() user: AuthUserType) {
    return this.forgeModelService.getUploadStatus(user.siteId);
  }

  @Get(':id')
  findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.forgeModelService.findOne(id, user.siteId);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.forgeModelService.create(user.siteId, body);
  }

  @Put(':id')
  update(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.forgeModelService.update(id, user.siteId, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.forgeModelService.remove(id, user.siteId);
  }

  @Post('upload/:id')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.forgeModelService.handleUpload(id, user.siteId, file);
  }
}
```

- [ ] **Step 5:** Create `forge-model.module.ts`:

```typescript
// src/modules/forge-model/forge-model.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { ForgeModel } from 'src/database/models/forge-model.model';
import { ForgeModelController } from './forge-model.controller';
import { ForgeModelService } from './forge-model.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([ForgeModel])],
  controllers: [ForgeModelController],
  providers: [ForgeModelService],
})
export class ForgeModelModule {}
```

- [ ] **Step 6:** Add `ForgeModelModule` to `app.module.ts`.

- [ ] **Step 7:** Test:
```bash
curl http://localhost:3000/api/forge-model -H "Authorization: Bearer <token>"
# Expected: []

curl -X POST http://localhost:3000/api/forge-model \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Building A BIM","device_id":"dev1"}'
# Expected: ForgeModel object
```

- [ ] **Step 8:** Commit:
```bash
git add src/database/models/forge-model.model.ts \
        src/database/database.module.ts \
        src/modules/forge-model/ \
        src/app.module.ts
git commit -m "feat(forge-model): add forge model CRUD + file upload endpoints"
```

---

## Task 9: PTW Permit System (Full)

**Problem:** FE uses a full permit workflow: templates, signatures, permit CRUD with states (sign, assign, approve, revoke). This is the biggest migration.

**Scope** (what FE actually calls from the scan):
- `GET/POST /api/permit-signature` (PermitForm)
- `GET/POST/PUT/DELETE /api/permit-template` (template management)
- `GET/POST/PUT/DELETE /api/permit` + workflow actions (sign, assign, fill-in-form, status)
- `GET /api/permit/stats/status`

**Files:**
- Create: `src/database/models/permit.model.ts`
- Create: `src/database/models/permit-template.model.ts`
- Create: `src/database/models/permit-signature.model.ts`
- Modify: `src/database/database.module.ts`
- Create: `src/modules/permit/permit-template.controller.ts`
- Create: `src/modules/permit/permit-signature.controller.ts`
- Create: `src/modules/permit/permit.controller.ts`
- Create: `src/modules/permit/permit.service.ts`
- Create: `src/modules/permit/permit.module.ts`
- Modify: `src/app.module.ts`

- [ ] **Step 1:** Create Sequelize models:

```typescript
// src/database/models/permit-template.model.ts
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'permit_templates', timestamps: true, underscored: true })
export class PermitTemplate extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.STRING })
  name: string;

  @Column({ type: DataType.STRING })
  category: string;

  @Column({
    type: DataType.TEXT('long'),
    get() { const v = this.getDataValue('form_config'); return v ? JSON.parse(v) : null; },
    set(v: any) { this.setDataValue('form_config', JSON.stringify(v)); },
  })
  form_config: any;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  is_active: boolean;
}
```

```typescript
// src/database/models/permit-signature.model.ts
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'permit_signatures', timestamps: true, underscored: true })
export class PermitSignature extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  user_id: string;

  @Column({ type: DataType.STRING })
  name: string;

  @Column({ type: DataType.TEXT })
  image_url: string;
}
```

```typescript
// src/database/models/permit.model.ts
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'permits', timestamps: true, underscored: true })
export class Permit extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  company_code: string;

  @Column({ type: DataType.STRING })
  template_id: string;

  @Column({ type: DataType.STRING })
  title: string;

  @Column({
    type: DataType.STRING,
    defaultValue: 'draft',
    comment: 'draft | pending | approved | rejected | expired | revoked',
  })
  status: string;

  @Column({ type: DataType.STRING })
  created_by: string;

  @Column({ type: DataType.TEXT('long'),
    get() { const v = this.getDataValue('form_data'); return v ? JSON.parse(v) : null; },
    set(v: any) { this.setDataValue('form_data', JSON.stringify(v)); },
  })
  form_data: any;

  @Column({ type: DataType.TEXT,
    get() { const v = this.getDataValue('assignees'); return v ? JSON.parse(v) : []; },
    set(v: any) { this.setDataValue('assignees', JSON.stringify(v)); },
  })
  assignees: any[];

  @Column({ type: DataType.DATE })
  valid_from: Date;

  @Column({ type: DataType.DATE })
  valid_to: Date;
}
```

- [ ] **Step 2:** Register all 3 models in `database.module.ts`.

- [ ] **Step 3:** Create `PermitService`:

```typescript
// src/modules/permit/permit.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Permit } from 'src/database/models/permit.model';
import { PermitTemplate } from 'src/database/models/permit-template.model';
import { PermitSignature } from 'src/database/models/permit-signature.model';

@Injectable()
export class PermitService {
  constructor(
    @InjectModel(Permit) private permitModel: typeof Permit,
    @InjectModel(PermitTemplate) private templateModel: typeof PermitTemplate,
    @InjectModel(PermitSignature) private signatureModel: typeof PermitSignature,
  ) {}

  // ----- PERMIT TEMPLATE -----
  findAllTemplates(companyCode: string, category?: string) {
    const where: any = { company_code: companyCode };
    if (category) where.category = category;
    return this.templateModel.findAll({ where, order: [['created_at', 'DESC']] });
  }

  getTemplateCategories(companyCode: string) {
    return this.templateModel.findAll({
      where: { company_code: companyCode },
      attributes: ['category'],
      group: ['category'],
    });
  }

  async findTemplateById(id: string, companyCode: string) {
    const t = await this.templateModel.findOne({ where: { id, company_code: companyCode } });
    if (!t) throw new NotFoundException(`Template ${id} not found`);
    return t;
  }

  createTemplate(companyCode: string, body: any) {
    return this.templateModel.create({ ...body, company_code: companyCode });
  }

  async updateTemplate(id: string, companyCode: string, body: any) {
    await this.templateModel.update(body, { where: { id, company_code: companyCode } });
    return this.findTemplateById(id, companyCode);
  }

  async deleteTemplate(id: string, companyCode: string) {
    const count = await this.templateModel.destroy({ where: { id, company_code: companyCode } });
    if (!count) throw new NotFoundException(`Template ${id} not found`);
  }

  // ----- PERMIT SIGNATURE -----
  findSignatures(userId: string) {
    return this.signatureModel.findAll({ where: { user_id: userId } });
  }

  createSignature(userId: string, body: { name: string; image_url: string }) {
    return this.signatureModel.create({ ...body, user_id: userId });
  }

  async deleteSignature(id: string, userId: string) {
    const count = await this.signatureModel.destroy({ where: { id, user_id: userId } });
    if (!count) throw new NotFoundException(`Signature ${id} not found`);
  }

  // ----- PERMIT CRUD -----
  findAll(companyCode: string, status?: string) {
    const where: any = { company_code: companyCode };
    if (status) where.status = status;
    return this.permitModel.findAll({ where, order: [['created_at', 'DESC']] });
  }

  async findById(id: string, companyCode: string) {
    const p = await this.permitModel.findOne({ where: { id, company_code: companyCode } });
    if (!p) throw new NotFoundException(`Permit ${id} not found`);
    return p;
  }

  create(companyCode: string, userId: string, body: any) {
    return this.permitModel.create({ ...body, company_code: companyCode, created_by: userId, status: 'draft' });
  }

  async update(id: string, companyCode: string, body: any) {
    await this.permitModel.update(body, { where: { id, company_code: companyCode } });
    return this.findById(id, companyCode);
  }

  async updateStatus(id: string, companyCode: string, status: string) {
    await this.permitModel.update({ status }, { where: { id, company_code: companyCode } });
    return this.findById(id, companyCode);
  }

  async delete(id: string, companyCode: string) {
    const count = await this.permitModel.destroy({ where: { id, company_code: companyCode } });
    if (!count) throw new NotFoundException(`Permit ${id} not found`);
  }

  getStatusStats(companyCode: string) {
    return this.permitModel.findAll({
      where: { company_code: companyCode },
      attributes: ['status', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']],
      group: ['status'],
    });
  }
}
```

- [ ] **Step 4:** Create controllers:

```typescript
// src/modules/permit/permit-signature.controller.ts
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
```

```typescript
// src/modules/permit/permit-template.controller.ts
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { PermitService } from './permit.service';

@RawResponse()
@Controller('permit-template')
@UseGuards(UmsAuthGuard)
export class PermitTemplateController {
  constructor(private readonly permitService: PermitService) {}

  @Get()
  findAll(@AuthUser() user: AuthUserType, @Query('category') category?: string) {
    return this.permitService.findAllTemplates(user.siteId, category);
  }

  @Get('category')
  getCategories(@AuthUser() user: AuthUserType) {
    return this.permitService.getTemplateCategories(user.siteId);
  }

  @Get(':id')
  findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.permitService.findTemplateById(id, user.siteId);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.permitService.createTemplate(user.siteId, body);
  }

  @Put(':id')
  update(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.updateTemplate(id, user.siteId, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.permitService.deleteTemplate(id, user.siteId);
  }
}
```

```typescript
// src/modules/permit/permit.controller.ts
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { PermitService } from './permit.service';

@RawResponse()
@Controller('permit')
@UseGuards(UmsAuthGuard)
export class PermitController {
  constructor(private readonly permitService: PermitService) {}

  @Get('stats/status')
  getStatusStats(@AuthUser() user: AuthUserType) {
    return this.permitService.getStatusStats(user.siteId);
  }

  @Get()
  findAll(@AuthUser() user: AuthUserType, @Query('status') status?: string) {
    return this.permitService.findAll(user.siteId, status);
  }

  @Get(':id')
  findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.permitService.findById(id, user.siteId);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.permitService.create(user.siteId, user.sub, body);
  }

  @Put(':id')
  update(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, body);
  }

  @Put(':id/status')
  updateStatus(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.permitService.updateStatus(id, user.siteId, status);
  }

  // Workflow actions — all map to updateStatus or update
  @Put(':id/sign')
  sign(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, { ...body, signed_by: user.sub });
  }

  @Put(':id/accept-state')
  acceptState(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.updateStatus(id, user.siteId, body.status || 'approved');
  }

  @Put(':id/revoke')
  revoke(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.permitService.updateStatus(id, user.siteId, 'revoked');
  }

  @Put(':id/fill-in-form')
  fillInForm(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, { form_data: body });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.permitService.delete(id, user.siteId);
  }
}
```

- [ ] **Step 5:** Create `permit.module.ts`:

```typescript
// src/modules/permit/permit.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Permit } from 'src/database/models/permit.model';
import { PermitTemplate } from 'src/database/models/permit-template.model';
import { PermitSignature } from 'src/database/models/permit-signature.model';
import { PermitController } from './permit.controller';
import { PermitTemplateController } from './permit-template.controller';
import { PermitSignatureController } from './permit-signature.controller';
import { PermitService } from './permit.service';

@Module({
  imports: [
    AuthModule,
    SequelizeModule.forFeature([Permit, PermitTemplate, PermitSignature]),
  ],
  controllers: [PermitController, PermitTemplateController, PermitSignatureController],
  providers: [PermitService],
})
export class PermitModule {}
```

- [ ] **Step 6:** Add `PermitModule` to `app.module.ts`.

- [ ] **Step 7:** Test:
```bash
# Create template
curl -X POST http://localhost:3000/api/permit-template \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Hot Work Permit","category":"hot_work","form_config":{}}'
# Expected: template object

# Get templates
curl http://localhost:3000/api/permit-template -H "Authorization: Bearer <token>"
# Expected: array

# Create signature
curl -X POST http://localhost:3000/api/permit-signature \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","image_url":"data:image/png;base64,..."}'
# Expected: signature object

# Create permit
curl -X POST http://localhost:3000/api/permit \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Permit","template_id":"<template_id>"}'
# Expected: permit object
```

- [ ] **Step 8:** Commit:
```bash
git add src/database/models/permit*.model.ts \
        src/database/database.module.ts \
        src/modules/permit/ \
        src/app.module.ts
git commit -m "feat(permit): add PTW permit system - permit, template, signature endpoints"
```

---

## Task 10: Video Detection Module

**Problem:** FE calls `/api/v1/video-detections/engines` (settings), video list/detail endpoints.

**Approach:** CMP already has `/v1/drone-analysis/` with a similar pattern. For video-detections, reuse Detection and Monitor models. Video processing (create, status push) throws `ServiceUnavailableException` for now (same as drone-analysis in CMP).

**Files:**
- Create: `src/modules/video-detection/video-detection.controller.ts`
- Create: `src/modules/video-detection/video-detection.service.ts`
- Create: `src/modules/video-detection/video-detection.module.ts`
- Modify: `src/app.module.ts`

- [ ] **Step 1:** Create `VideoDetectionService`:

```typescript
// src/modules/video-detection/video-detection.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { Engine } from 'src/database/models/engine.model';
import { Op } from 'sequelize';

@Injectable()
export class VideoDetectionService {
  constructor(
    @InjectModel(Monitor) private monitorModel: typeof Monitor,
    @InjectModel(Detection) private detectionModel: typeof Detection,
    @InjectModel(Engine) private engineModel: typeof Engine,
  ) {}

  // Engines settings (what engines are used for video detection per site)
  async getEngines(siteId: string) {
    // Return engines associated with video monitors for this site
    const monitors = await this.monitorModel.findAll({
      where: { siteId, is_video: true },
      attributes: ['engines'],
    });
    const engineIds = new Set<string>();
    monitors.forEach((m) => {
      const engines = (m as any).engines || [];
      engines.forEach((e: string) => engineIds.add(e));
    });
    if (!engineIds.size) return [];
    return this.engineModel.findAll({ where: { id: Array.from(engineIds) } });
  }

  async getVideos(siteId: string) {
    // Video monitors = monitors where is_video=true
    return this.monitorModel.findAll({ where: { siteId, is_video: true } });
  }

  async getVideoById(monitorId: string, siteId: string) {
    const monitor = await this.monitorModel.findOne({ where: { id: monitorId, siteId, is_video: true } });
    if (!monitor) throw new NotFoundException(`Video monitor ${monitorId} not found`);
    return monitor;
  }

  async getDetections(siteId: string, monitorId?: string) {
    const monitors = await this.monitorModel.findAll({
      where: { siteId, is_video: true, ...(monitorId ? { id: monitorId } : {}) },
      attributes: ['id'],
    });
    const monitorIds = monitors.map((m) => m.id);
    return this.detectionModel.findAll({
      where: { monitor_id: { [Op.in]: monitorIds } },
      order: [['timestamp', 'DESC']],
      limit: 100,
    });
  }
}
```

- [ ] **Step 2:** Create `VideoDetectionController`:

```typescript
// src/modules/video-detection/video-detection.controller.ts
import { Controller, Get, Param, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { VideoDetectionService } from './video-detection.service';

@RawResponse()
@Controller('v1/video-detections')
@UseGuards(UmsAuthGuard)
export class VideoDetectionController {
  constructor(private readonly videoDetectionService: VideoDetectionService) {}

  @Get('engines')
  getEngines(@AuthUser() user: AuthUserType) {
    return this.videoDetectionService.getEngines(user.siteId);
  }

  @Get('videos')
  getVideos(@AuthUser() user: AuthUserType) {
    return this.videoDetectionService.getVideos(user.siteId);
  }

  @Get('videos/:monitorId')
  getVideoById(@AuthUser() user: AuthUserType, @Param('monitorId') monitorId: string) {
    return this.videoDetectionService.getVideoById(monitorId, user.siteId);
  }

  @Get('detections')
  getDetections(@AuthUser() user: AuthUserType) {
    return this.videoDetectionService.getDetections(user.siteId);
  }

  @Get('videos/:monitorId/detections')
  getMonitorDetections(@AuthUser() user: AuthUserType, @Param('monitorId') monitorId: string) {
    return this.videoDetectionService.getDetections(user.siteId, monitorId);
  }

  // Write ops not supported in CMP — video processing is handled externally
  @Get('videos/:monitorId/webodm-tasks-progress')
  getWebodmProgress() {
    throw new ServiceUnavailableException('Video processing not available in CMP');
  }
}
```

- [ ] **Step 3:** Create `video-detection.module.ts`:

```typescript
// src/modules/video-detection/video-detection.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { Engine } from 'src/database/models/engine.model';
import { VideoDetectionController } from './video-detection.controller';
import { VideoDetectionService } from './video-detection.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Monitor, Detection, Engine])],
  controllers: [VideoDetectionController],
  providers: [VideoDetectionService],
})
export class VideoDetectionModule {}
```

- [ ] **Step 4:** Add `VideoDetectionModule` to `app.module.ts`.

- [ ] **Step 5:** Test:
```bash
curl http://localhost:3000/api/v1/video-detections/engines \
  -H "Authorization: Bearer <token>"
# Expected: array of engines (or [])

curl http://localhost:3000/api/v1/video-detections/videos \
  -H "Authorization: Bearer <token>"
# Expected: array of video monitors
```

- [ ] **Step 6:** Commit:
```bash
git add src/modules/video-detection/ src/app.module.ts
git commit -m "feat(video-detection): add video detection read endpoints"
```

---

## Final: Verification Checklist

After all tasks complete, test these FE-critical paths:

- [ ] `GET /api/monitor` → 200 (camera list)
- [ ] `POST /api/monitor` → 201 (create camera)
- [ ] `PUT /api/dashboard/detection-status/yes` → 200
- [ ] `POST /api/monitors/layouts` → 201
- [ ] `GET /api/monitors/layouts-configurations/all` → 200
- [ ] `GET /api/companies-monitors-engines/infos/:code` → 200
- [ ] `GET /api/stats/monitor-status-count` → 200
- [ ] `GET /api/stats/overview` → 200
- [ ] `GET /api/stats/alerts-trend/summary/all` → 200
- [ ] `GET /api/stats/events/telegram` → 200
- [ ] `POST /api/file-upload` with file → 200
- [ ] `GET /api/forge-model` → 200
- [ ] `GET /api/userpreference` → 200
- [ ] `POST /api/userpreference/settings/map/map_filter_marker` → 201
- [ ] `GET /api/permit-template` → 200
- [ ] `GET /api/permit-signature` → 200
- [ ] `GET /api/permit` → 200
- [ ] `GET /api/v1/video-detections/engines` → 200

---

## Excluded / Deferred

| Module | Reason |
|--------|--------|
| Camera AI detection | [TEMPORARY SKIP] data format mismatch |
| Smart Watch | [TEMPORARY SKIP] |
| Gas Sensor | [TEMPORARY SKIP] |
| Digital Tracking | [TEMPORARY SKIP] |
| Task Management | External service (`API_TASK_MANAGEMENT`) |
| DWSS full workflow | External service (`API_DWSS_URL`) |
| Superset/Charts | External service (`API_SUPERSET_URL`) |
| Permit AI analysis | Requires LLM integration, deferred |
| Forge Viewer 3D render | Requires Autodesk Forge keys, deferred |
