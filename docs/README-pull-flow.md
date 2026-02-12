# Pull Flow Documentation

This document describes how the SP Vendor **Pull** flow works, how to add a new pull flow, and how to change the cron schedule for each pull.

---

## Overview: How Pull Works

The pull flow fetches data from the SP Vendor API on a schedule and pushes it into the CMP pipeline via RabbitMQ. There are three kinds of pull:

| Type | Description | Cron → Queue | Worker | Service method |
|------|-------------|--------------|--------|----------------|
| **Measurements** | Time-series measurements for all IoT categories | `sp_vendor.pull.measurement` | `SpVendorPullWorker` | `handlePullMeasurements` |
| **Alerts** | Alerts for all categories | `sp_vendor.pull.alert` | `SpVendorPullWorker` | `handlePullAlerts` |
| **Devices** | Device list per category (e.g. MEWP, Tower Crane) | `{category}.pull.device` | Module pull worker | `SpVendorPullService.handlePullDevices` |
| **Software data** | Software records per category (e.g. E-Permit, VR Training) | `{category}.pull.data` | Module pull worker | `SpVendorPullService.handlePullSoftwareData` |

### Flow (device / software pull)

1. **Cron** (e.g. `MewpPullCronService`) runs on a schedule (`@Cron(CronExpression.EVERY_MINUTE)`).
2. Cron gets `siteIds` from `SitesService.getAllSiteIds()` and **publishes** one message per site to RabbitMQ with pattern e.g. `mewp.pull.device` and payload `{ siteId }`.
3. The **pull worker** in the feature module (e.g. `MewpPullWorker`) subscribes to that pattern, receives the message, and calls `SpVendorPullService.handlePullDevices` (or `handlePullSoftwareData`) with the right `category4S` and a callback.
4. **SpVendorPullService** uses site vendor config, sync window (`lastSyncedAt`), and calls the SP Vendor API (devices or software). It then invokes the callback to **publish** to the insert pipeline (e.g. `IOT_DEVICE_4S` or `SOFTWARE_INSERT_DATA`).
5. Downstream **insert workers** consume those messages and persist data.

Measurements and alerts follow the same idea but use a single cron and `SpVendorPullWorker`; the service groups results by `category4S` and publishes to the correct insert patterns.

### Key files

- **Cron jobs**: `src/sp-vendor/jobs/*-pull-cron.service.ts`
- **SP Vendor worker** (measurements/alerts): `src/sp-vendor/sp-vendor.pull.worker.ts`
- **Shared pull logic**: `src/sp-vendor/sp-vendor-pull.service.ts`
- **Message patterns**: `src/common/constants/message-patterns.constant.ts`
- **Category 4S**: `src/common/constants/category4s.constant.ts`
- **Module registration**: `src/sp-vendor/sp-vendor.module.ts` (crons), each feature module (pull worker)

---

## Changing Cron Time for a Pull Flow

Each pull flow has its own cron service under `src/sp-vendor/jobs/`. The schedule is set by the `@Cron()` decorator from `@nestjs/schedule`.

### Step 1: Open the cron service

Find the file for that flow, for example:

- MEWP devices: `src/sp-vendor/jobs/mewp-pull-cron.service.ts`
- E-Permit data: `src/sp-vendor/jobs/e-permit-pull-cron.service.ts`
- Measurements: `src/sp-vendor/jobs/sp-vendor-pull-cron.service.ts`
- Alerts: same file, method `handlePullAlertsCron` (currently no `@Cron` on it)

### Step 2: Change the schedule

Use the `@Cron()` decorator on the handler method.

**Using NestJS built-in expressions:**

```ts
import { Cron, CronExpression } from '@nestjs/schedule';

// Examples:
@Cron(CronExpression.EVERY_MINUTE)           // every minute
@Cron(CronExpression.EVERY_5_MINUTES)       // every 5 minutes
@Cron(CronExpression.EVERY_10_MINUTES)       // every 10 minutes
@Cron(CronExpression.EVERY_30_MINUTES)       // every 30 minutes
@Cron(CronExpression.EVERY_HOUR)            // every hour
@Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT) // 00:00
@Cron(CronExpression.EVERY_30_SECONDS)      // every 30 seconds
```

**Custom cron expression** (standard cron format: second minute hour day month weekday):

```ts
@Cron('0 */5 * * * *')   // every 5 minutes
@Cron('0 0 * * * *')     // every hour at minute 0
@Cron('30 0 * * * *')    // every day at 00:00:30
```

After editing, save the file. No other change is required; `ScheduleModule` is already loaded in `app.module.ts` and the cron services are provided by `SpVendorModule`.

---

## Adding a New Pull Flow

You can add a new **device** pull or a new **software data** pull by following the same pattern as existing flows (e.g. MEWP for devices, E-Permit for software).

### 1. Message pattern

In `src/common/constants/message-patterns.constant.ts`, add a pattern for the new pull (and insert target if new):

```ts
// Pull trigger (cron publishes to this)
MY_CATEGORY_PULL_DEVICE: 'my_category.pull.device',   // or PULL_DATA for software

// If you have a new insert target, add it too, e.g.:
// MY_CATEGORY_DEVICE: 'my_category.insert.device',
```

### 2. Category 4S (if new category)

If this is a new category, add it in `src/common/constants/category4s.constant.ts` to `CATEGORY_4S_IOT_DEVICE` or `CATEGORY_4S_SOFTWARE`, and add any new routing in `SpVendorPullService` (e.g. `getQueuePatternForCategory` / `getQueuePatternForCategoryAlert`) if the shared measurements/alerts flow must support it.

### 3. Cron service

Create `src/sp-vendor/jobs/my-category-pull-cron.service.ts`:

- Inject `SitesService` and `MESSAGE_BROKER`.
- Use `@Cron(CronExpression.EVERY_MINUTE)` (or the schedule you want).
- In the handler: get `siteIds` with `this.sitesService.getAllSiteIds()`, then for each `siteId` call `this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.MY_CATEGORY_PULL_DEVICE, { siteId })`.

Follow the structure of `mewp-pull-cron.service.ts` (devices) or `e-permit-pull-cron.service.ts` (software).

### 4. Pull worker in the feature module

In the feature module (e.g. `src/modules/my-category/controllers/my-category.pull.worker.ts`):

- Use `@MessagePattern(QUEUE_MESSAGE_PATTERNS.MY_CATEGORY_PULL_DEVICE)` (or `PULL_DATA`).
- In the handler: validate `siteId`, then:
  - **Devices**: `await this.spVendorPullService.handlePullDevices(siteId, CATEGORY_4S.MY_CATEGORY, (data, pulledSiteId) => { ... })`. In the callback, publish to the insert pattern (e.g. `QUEUE_MESSAGE_PATTERNS.IOT_DEVICE_4S` with `type: 'device'`, `data: data.list`, `siteId: pulledSiteId`).
  - **Software**: `await this.spVendorPullService.handlePullSoftwareData(siteId, CATEGORY_4S_SOFTWARE.MY_CATEGORY, (data, pulledSiteId) => { ... })`. In the callback, publish to `QUEUE_MESSAGE_PATTERNS.SOFTWARE_INSERT_DATA` with the appropriate payload.

Use existing workers as templates: e.g. `mewp.pull.worker.ts` for devices, `e-permit.pull.worker.ts` for software. Ensure ack/nack and error logging match the project style.

### 5. Register the cron and worker

- **Cron**: In `src/sp-vendor/sp-vendor.module.ts`, add the new cron service to `providers` and import it at the top.
- **Worker**: In the feature module’s `*.module.ts`, add the pull worker to `controllers` and ensure the module imports `SpVendorModule` and `MessagingModule`.

### 6. Sync key (if new category)

If the category is new, add the corresponding sync key in `src/sp-vendor/constants/sp-vendor-sync-keys.constant.ts` (e.g. in the object used by `getDevicesSyncKey` / `getSoftwareSyncKey`) so `lastSyncedAt` is stored per category/site.

### Checklist

- [ ] Message pattern in `message-patterns.constant.ts`
- [ ] Category 4S constant (if new) and any routing in `SpVendorPullService`
- [ ] New cron service in `src/sp-vendor/jobs/`
- [ ] New pull worker in the feature module
- [ ] Cron registered in `SpVendorModule`
- [ ] Pull worker registered in the feature module
- [ ] Sync key for the new category (if applicable)

After that, the new pull flow will run on the schedule defined in the cron service, and you can change that schedule by editing the `@Cron()` decorator as described above.
