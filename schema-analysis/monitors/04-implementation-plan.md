# Implementation Plan: ai_monitoring_devices → ECMP UI Monitor Integration

**Mục tiêu:** Sửa CMP backend để ECMP UI gọi `GET /api/monitor` và nhận data từ `ai_monitoring_devices`, không sửa UI.

**Tham khảo:** `03-mapping-gap-analysis.md` — chi tiết field mapping và gap analysis.

---

## Tổng quan các tasks

```
Phase 1 — DB Schema
Phase 2 — Model & DTO
Phase 3 — Service Layer (transform + upsert)
Phase 4 — Controller / Endpoint
Phase 5 — Test & Verify
```

---

## Phase 1 — DB Schema Migration

### Task 1.1 — Chạy migration SQL

> **Lưu ý:** CMP không có migration system. Chạy SQL này trực tiếp trên DB.
> Tên table = `${DB_PREFIX}_ai_monitoring_devices`. Default prefix = `cic_cmp` → `cic_cmp_ai_monitoring_devices`. Kiểm tra biến môi trường `DB_PREFIX` nếu khác.
> Nếu column đã tồn tại thì MySQL sẽ báo lỗi — bỏ dòng đó ra và chạy lại.

```sql
-- Kiểm tra trước
DESCRIBE cic_cmp_ai_monitoring_devices;

-- Chạy migration
ALTER TABLE cic_cmp_ai_monitoring_devices
  -- Ưu tiên cao (cần cho UI hoạt động cơ bản)
  ADD COLUMN snapshot VARCHAR(255) NULL,
  ADD COLUMN snapshotCreatedAt DATETIME NULL,
  ADD COLUMN type VARCHAR(255) NULL,
  ADD COLUMN color VARCHAR(255) NULL DEFAULT 'blue',
  ADD COLUMN status VARCHAR(255) NULL DEFAULT 'online',
  ADD COLUMN engines TEXT NULL,
  ADD COLUMN enginesRequireApproval TEXT NULL,
  ADD COLUMN zone TEXT NULL,
  -- Ưu tiên trung bình
  ADD COLUMN pendingEngines TEXT NULL,
  ADD COLUMN config TEXT NULL,
  -- Ưu tiên thấp
  ADD COLUMN graph TEXT NULL,
  ADD COLUMN rule TEXT NULL,
  ADD COLUMN seqNoFormat VARCHAR(255) NULL,
  ADD COLUMN description TEXT NULL,
  ADD COLUMN isThermalCamera TINYINT(1) NULL DEFAULT 0,
  ADD COLUMN isVideo TINYINT(1) NULL DEFAULT 0,
  ADD COLUMN isDroneVideo TINYINT(1) NULL DEFAULT 0,
  ADD COLUMN cameraIdentification VARCHAR(255) NULL,
  ADD COLUMN platformDeviceId VARCHAR(255) NULL,
  ADD COLUMN batteryMonitoringDeviceSn VARCHAR(255) NULL,
  ADD COLUMN batteryPercentage FLOAT NULL,
  ADD COLUMN batteryThreshold FLOAT NULL;

-- Verify
DESCRIBE cic_cmp_ai_monitoring_devices;
```

---

## Phase 2 — Model & DTO Updates

### Task 2.1 — Cập nhật Sequelize model

**File:** `src/database/models/ai-monitoring-device.model.ts`

- Thêm `@Column` cho tất cả columns mới từ Phase 1
- Thêm getter/setter cho JSON fields (`engines`, `engines_require_approval`, `zone`, `pending_engines`, `graph`, `rule`, `config`) — giống cách ECMP làm trong `monitors` model
- Giữ nguyên `@Table` không có `underscored: true` (DB columns đang là camelCase)

### Task 2.2 — Cập nhật metadata DTO

**File:** `src/modules/ai-monitoring/dto/ai-monitoring-device-metadata.dto.ts`

Thêm 2 fields stream URL còn thiếu:
- `subStreamUrl?: string` — map tới `sub_connection_uri`
- `rtmpUrl?: string` — map tới `rtmp_uri`

### Task 2.3 — Cập nhật Push API DTO

**File:** `src/modules/ai-monitoring/dto/push.ai-monitoring-device.param.dto.ts`

Thêm tất cả fields mới dưới dạng `@IsOptional()` để external caller (SP/viAct) có thể push data vào các columns mới.

---

## Phase 3 — Service Layer

### Task 3.1 — Cập nhật `upsertDevices()` — updateOnDuplicate list

**File:** `src/modules/ai-monitoring/services/ai-monitoring-devices.service.ts`

Thêm tất cả columns mới vào `updateOnDuplicate` array trong `bulkCreate()`:
```typescript
updateOnDuplicate: [
  'deviceSn', 'siteId', 'cicSiteId', 'deviceName', 'machineId',
  'machineType', 'pushTime', 'metadata',
  // Thêm mới:
  'snapshot', 'snapshot_created_at', 'type', 'color', 'status',
  'engines', 'engines_require_approval', 'zone',
  'pending_engines', 'config',
  'graph', 'rule', 'seq_no_format', 'description',
  'is_thermal_camera', 'is_video', 'is_drone_video',
  'camera_identification', 'platform_device_id',
  'battery_monitoring_device_sn', 'battery_percentage', 'battery_threshold',
]
```

### Task 3.2 — Thêm method `findAllAsMonitors()` — transform sang ICamera shape

**File:** `src/modules/ai-monitoring/services/ai-monitoring-devices.service.ts`

Method mới (hoặc thêm transform vào `findAll()` hiện có):

```typescript
// Mapping ai_monitoring_device → ICamera shape cho ECMP UI
private toMonitorShape(device: AiMonitoringDevice): object {
  return {
    id: device.deviceSn,
    sn: device.deviceSn,
    company_code: device.siteId,
    name: device.deviceName,
    connection_uri: device.metadata?.streamUrl ?? '',
    sub_connection_uri: device.metadata?.subStreamUrl ?? '',
    rtmp_uri: device.metadata?.rtmpUrl ?? '',
    location: device.metadata?.locationDesc ?? '',
    snapshot: device.snapshot ?? '',
    snapshot_created_at: device.snapshot_created_at ?? null,
    type: device.type ?? 'camera',
    color: device.color ?? 'blue',
    status: device.status ?? 'online',
    engines: device.engines ?? [],
    engines_require_approval: device.engines_require_approval ?? [],
    pending_engines: device.pending_engines ?? [],
    zone: device.zone ?? [],
    graph: device.graph ?? {},
    rule: device.rule ?? [],
    config: device.config ?? {},
    created_at: device.createdAt,
    updated_at: device.updatedAt,
  };
}
```

> **Lưu ý:** Nếu model đã có getter/setter cho JSON fields thì không cần `JSON.parse()` thủ công — Sequelize lo.

---

## Phase 4 — Controller / Endpoint

### Task 4.1 — Thêm route `GET /api/monitor` trong CMP ✅ DONE

**Quyết định:** Thêm route mới `/api/monitor` (alias) trỏ tới `AiMonitoringDevicesService` → ECMP UI không cần sửa URL.

**File cần tạo/sửa:**
- Thêm endpoint `GET /monitor` vào monitors controller (hoặc tạo controller mới)
- Nhận query params: `company_code`, `orderBy`, `engines`, `text_search` — giống ECMP
- Gọi `findAllAsMonitors()`, return array ICamera shape
- Bọc `@RawResponse()` nếu cần bypass ResponseInterceptor

**Đã apply:** `monitors.controller.ts` → `GET /monitor` → `aiMonitoringDevicesService.findAllAsMonitors()`

### Task 4.2 — Thêm route `GET /api/monitor/:id` ✅ DONE

- Nhận `id` = `deviceSn`
- Gọi `findOneAsMonitor(id, company_code)`, transform sang ICamera shape
- Return single monitor object

**Đã apply:** `monitors.controller.ts` → `GET /monitor/:id` → `aiMonitoringDevicesService.findOneAsMonitor()`

### Task 4.3 — Apply route `PUT /api/monitor/:id` ✅ DONE

- Nhận `id` = `deviceSn`, body = ICamera fields
- Map ngược ICamera → AiMonitoringDevice columns (reverse of `toMonitorShape`)
- Merge metadata fields (streamUrl, subStreamUrl, rtmpUrl, locationDesc)
- JSON fields (engines, zone, rule, etc.) serialize thành string trước khi lưu

**Đã apply:** `monitors.controller.ts` → `PUT /monitor/:id` → `aiMonitoringDevicesService.updateMonitor()`

### Task 4.5 — Apply route `GET /api/monitor/public/:id/zones` ✅ DONE

- Nhận `id` = `deviceSn`, không cần auth
- Return `{ id, zone, name }` (ECMP trả về chỉ `zone[]`, CMP giữ superset shape)

**Đã apply:** `monitors.controller.ts` → `GET /monitor/public/:id/zones` → `aiMonitoringDevicesService.getPublicZones()`

### Task 4.6 — [PENDING CONFIRM] `POST /api/monitor` và `DELETE /api/monitor/:id`

**Cần confirm với sếp** trước khi triển khai:

| API | Option A | Option B |
|-----|----------|----------|
| `POST /monitor` (tạo monitor) | SP đẩy qua Open API (`POST /measurementTypes/AI_Monitoring/devices`) | CMP support API này để ECMP UI tạo được trực tiếp |
| `DELETE /monitor/:id` (xóa monitor) | Thêm method `deleteMonitor()` vào `AiMonitoringDevicesService` | Giữ nguyên monitors table cũ |

**Hiện tại:** cả 2 vẫn gọi `monitorsService` (monitors table cũ) — sẽ fail nếu không có data ở monitors table.

**Khuyến nghị:** POST → Option A (SP là nguồn dữ liệu), DELETE → Option B (migrate sang ai_monitoring_devices).

---

## Phase 5 — Test & Verify

### Task 5.1 — Kiểm tra response shape

Gọi `GET /api/monitor?company_code=<code>` và so sánh với ECMP response:
- Tất cả fields trong `ICamera` đều có mặt
- JSON fields (`engines`, `zone`, etc.) được parse thành array/object (không phải string)
- `id` = `deviceSn` (string)
- `connection_uri` = `metadata.streamUrl`
- `sub_connection_uri` = `metadata.subStreamUrl`
- `rtmp_uri` = `metadata.rtmpUrl`

### Task 5.2 — Kiểm tra Push API vẫn hoạt động

Gọi `POST /measurementTypes/AI_Monitoring/devices` với payload bao gồm fields mới → verify data được lưu đúng vào các columns mới.

### Task 5.3 — Kiểm tra ECMP UI

Mở ECMP UI → Camera/Monitor pages → verify:
- Danh sách camera hiển thị đúng
- Thumbnail/snapshot hiển thị
- Stream URLs load được
- Engine tags hiển thị (nếu đã có data)
- Zone hiển thị (nếu đã có data)

---

## Dependency & Order

```
Task 1.1 → Task 2.1 → Task 3.1
                    → Task 3.2 → Task 4.1 → Task 5.1
Task 2.2 → Task 2.3 → Task 3.1
Task 1.2 → Task 2.1
Task 1.3 → Task 2.1 (có thể làm sau cùng)
```

## Files sẽ bị thay đổi

| File | Phase | Loại thay đổi |
|------|-------|--------------|
| DB migration SQL | 1 | ALTER TABLE |
| `src/database/models/ai-monitoring-device.model.ts` | 2.1 | Thêm @Column + getter/setter |
| `src/modules/ai-monitoring/dto/ai-monitoring-device-metadata.dto.ts` | 2.2 | Thêm subStreamUrl, rtmpUrl |
| `src/modules/ai-monitoring/dto/push.ai-monitoring-device.param.dto.ts` | 2.3 | Thêm @IsOptional fields |
| `src/modules/ai-monitoring/services/ai-monitoring-devices.service.ts` | 3.1, 3.2 | updateOnDuplicate + transform method |
| Controller (mới hoặc sửa) | 4.1, 4.2 | Thêm GET /api/monitor routes |
