# CMP AI Monitoring Alerts — Schema & Endpoints

## 1. Database Model: `ai_monitoring_device_alerts` (với prefix)

**File:** `src/database/models/ai-monitoring-alert.model.ts`

### Fields từ BaseAlert (inherited)

| Column | Type | Notes |
|--------|------|-------|
| `id` | INTEGER, PK, auto | Auto-increment ID |
| `siteId` | STRING(255) | Site ID (indexed) |
| `cicSiteId` | BIGINT | CIC Site ID (indexed) |
| `deviceSn` | STRING(255) | Device Serial Number (indexed) |
| `pushTime` | DATE | Push time from SP |
| `alertId` | STRING(255) | Unique Alert ID (unique per siteId) |
| `alertType` | STRING(255) | Alert type/engine name (indexed) |
| `alertNum` | INTEGER | Alert number (optional) |
| `alertLevel` | INTEGER, default 0 | 0=Notification, 1=Major, 2=Critical |
| `alertMessage` | JSON | Multilingual: `{ "en": "...", "zh": "..." }` |
| `alertTime` | DATE | When alert occurred (indexed) |
| `alertStatus` | INTEGER, default 0 | 0=Unprocessed, 1=Processing, 2=Processed |
| `metadata` | JSON | `{ notifyRecipient, triggerPersonnel, imageUrl }` |
| `createdAt` | DATE | |
| `updatedAt` | DATE | |

### Fields riêng của AiMonitoringDeviceAlert

| Column | Type | Notes |
|--------|------|-------|
| `videoUrl` | STRING(500) | Video URL (.mp4/.avi/.wmv/.rmvb) |
| `videoUploadedAt` | DATE | Video upload time |
| `handleTime` | DATE | Handle time (bắt buộc khi alertStatus=2) |

### Indexes
- `idx_ai_alert_device_sn` → `deviceSn`
- `idx_ai_alert_site_id` (unique) → `(siteId, alertId)`
- `idx_ai_alert_cic_site_id` (unique) → `(cicSiteId, alertId)`

### Relationships
- `BelongsTo` AiMonitoringDevice (foreignKey: `deviceSn`, as: `'device'`)

---

## 2. Push API (OAuth2 — SP sử dụng)

**Base path:** `measurementTypes/AI_Monitoring`

| Method | Path | Handler | Body |
|--------|------|---------|------|
| POST | `/alerts` | `pushAlerts()` | `PushAiAlertDto[]` — batch tạo alerts |
| POST | `/alertsMedia` | `pushAlertVideos()` | `PushAlertVideoDto[]` — cập nhật video URL |
| POST | `/alertsHandlingStatus` | `pushAlertsHandlingStatus()` | `UpdateAiAlertHandlingStatusDto[]` — cập nhật trạng thái xử lý |

---

## 3. CMP Query API (UMS Auth — UI sử dụng)

**Base path:** `cmp/ai-monitoring/alerts`

| Method | Path | Handler | Query Params |
|--------|------|---------|--------------|
| GET | `/` | `getAlerts()` | `page`, `pageSize`, `deviceSn`, `alertId`, `alertType`, `alertLevel`, `alertStatus`, `startDate`, `endDate`, `keyword` |
| GET | `/:id` | `getAlertById()` | path: `id` (int) |
| GET | `/charts/by-alert-types` | `getChartsByAlertTypes()` | `from`, `to` |
| GET | `/charts/overview` | `getChartsOverview()` | `from`, `to`, `groupBy` (day/week/month), `timezone` |
| GET | `/charts/by-devices` | `getChartsByDevices()` | `from`, `to` |

---

## 4. Service Methods

| Method | Purpose |
|--------|---------|
| `createBatch(alerts, userSiteId)` | Batch insert alerts (validate duplicate alertIds) |
| `updateAlertsVideo(videos, userSiteId)` | Batch update video URLs by alertId |
| `updateHandlingStatus(alerts, userSiteId)` | Batch update alertStatus + handleTime |
| `findAll(query, siteId, cicSiteId)` | Paginated list với full filtering |
| `findOne(id, siteId, cicSiteId)` | Single alert by DB id |
| `getAlertsCountByAlertTypes(from, to, ...)` | GROUP BY alertType chart |
| `getAlertsOverviewChart(query, ...)` | Time-series grouped by day/week/month |
| `getAlertsCountByDevices(from, to, ...)` | GROUP BY deviceSn chart |
