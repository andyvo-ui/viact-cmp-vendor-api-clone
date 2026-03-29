# Gap Analysis: ai_monitoring_devices → monitors API response

**Mục tiêu:** Sửa API `GET /api/ai-monitoring/devices` trong CMP để trả về shape giống `GET /api/monitor` của ECMP, từ đó ECMP UI không cần sửa gì.

---

## Phần 1 — ECMP UI đang expect gì từ `GET /api/monitor`

### ICamera interface (TypeScript type trong ECMP UI)

```typescript
interface ICamera {
  // Core identity
  id: string                          // = deviceSn trong CMP
  company_code: string
  name: string

  // Stream URLs
  connection_uri?: string             // RTSP main stream
  sub_connection_uri?: string         // RTSP sub-stream
  rtmp_uri?: string                   // RTMP stream

  // Snapshot
  snapshot: string
  snapshot_created_at: string

  // Display
  type: string
  color: string
  status?: string
  location?: string
  seq_no_format?: string
  description?: string
  sn?: string
  is_thermal_camera?: boolean
  is_video?: boolean
  is_drone_video?: boolean

  // AI/Detection — tất cả lưu dạng JSON string trong monitors table (không có relation table)
  engines: string[]                   // JSON array — engine IDs
  engines_require_approval: string[]  // JSON array
  pending_engines: any                // JSON array
  graph: []                           // JSON, thường empty
  zone: Zone[]                        // JSON array — detection zones
  rule: []                            // JSON, thường empty
  config: any                         // JSON object

  // Battery/IoT
  camera_identification?: string
  platform_device_id?: string
  battery_monitoring_device_sn?: string
  battery_percentage?: number
  battery_threshold?: number

  // Timestamps
  created_at: string
  updated_at: string
}
```

### Default attributes ECMP trả về trong `GET /api/monitor` (list)

```
id, name, engines, pending_engines, type, config, snapshot, snapshot_created_at,
connection_uri, sub_connection_uri, company_code, rtmp_uri, graph, zone, color,
camera_identification, platform_device_id, battery_monitoring_device_sn, battery_percentage
```

---

## Phần 2 — `ai_monitoring_devices` hiện có gì

| Column DB | Type | Ghi chú |
|-----------|------|---------|
| id | INTEGER AUTO_INCREMENT | Internal only — không expose ra ngoài |
| siteId | VARCHAR(255) | = company_code |
| cicSiteId | BIGINT | NULL |
| deviceSn | VARCHAR(255) | = ECMP monitors.id (identifier chung) |
| deviceName | VARCHAR(255) | = name |
| machineId | VARCHAR(255) | ID máy gắn với thiết bị |
| machineType | VARCHAR(255) | NULL |
| pushTime | DATETIME | Thời điểm thiết bị push data |
| metadata | JSON | `{ remark?, streamUrl?, locationDesc? }` |
| createdAt | DATETIME | |
| updatedAt | DATETIME | |

---

## Phần 3 — Mapping table: ai_monitoring_devices → ICamera

### Fields map trực tiếp (không cần thêm column)

| ICamera field | ai_monitoring_devices field | Ghi chú |
|--------------|---------------------------|---------|
| `id` | `deviceSn` | ✅ Identifier chung — ECMP monitors.id = CMP deviceSn |
| `sn` | `deviceSn` | Cùng giá trị với id |
| `company_code` | `siteId` | Rename trong response |
| `name` | `deviceName` | Rename |
| `created_at` | `createdAt` | camelCase → snake_case |
| `updated_at` | `updatedAt` | camelCase → snake_case |
| `location` | `metadata.locationDesc` | Nested → flat |
| `connection_uri` | `metadata.streamUrl` | ✅ Đã có trong metadata — map trực tiếp |

### Stream URLs — giữ trong metadata, thêm 2 fields mới

`streamUrl` trong metadata đã mapping từ `connection_uri`. Chỉ cần thêm 2 fields còn lại vào metadata:

| ICamera field | metadata field | Ghi chú |
|--------------|---------------|---------|
| `connection_uri` | `metadata.streamUrl` | ✅ Đã có |
| `sub_connection_uri` | `metadata.subStreamUrl` | Thêm mới vào metadata |
| `rtmp_uri` | `metadata.rtmpUrl` | Thêm mới vào metadata |

### Fields cần thêm column mới vào `ai_monitoring_devices`

> **Lưu ý về engines/zone/rule/graph:** Bên ECMP chúng được lưu dạng JSON string trực tiếp trong `monitors` table (getter/setter parse/serialize), không có relation table. CMP làm tương tự.

| ICamera field | Type | Mức độ cần | Ghi chú |
|--------------|------|-----------|---------|
| `snapshot` | VARCHAR(255) | **Cao** | UI hiển thị thumbnail |
| `snapshot_created_at` | DATETIME | **Cao** | Timestamp snapshot |
| `type` | VARCHAR(255) | **Cao** | Loại camera |
| `color` | VARCHAR(255) | **Cao** | Label màu trong UI |
| `status` | VARCHAR(255) | **Cao** | online/offline |
| `engines` | TEXT (JSON array) | **Cao** | Engine IDs — lưu JSON string như ECMP |
| `engines_require_approval` | TEXT (JSON array) | **Cao** | Dùng trong approval flow |
| `zone` | TEXT (JSON array) | **Cao** | Detection zones — lưu JSON string như ECMP |
| `pending_engines` | TEXT (JSON array) | **Trung bình** | |
| `config` | TEXT (JSON) | **Trung bình** | |
| `graph` | TEXT (JSON) | **Thấp** | Thường empty `{}` |
| `rule` | TEXT (JSON array) | **Thấp** | Thường empty `[]` |
| `seq_no_format` | VARCHAR(255) | **Thấp** | |
| `description` | TEXT | **Thấp** | |
| `is_thermal_camera` | TINYINT(1) | **Thấp** | |
| `is_video` | TINYINT(1) | **Thấp** | |
| `is_drone_video` | TINYINT(1) | **Thấp** | |
| `camera_identification` | VARCHAR(255) | **Thấp** | |
| `platform_device_id` | VARCHAR(255) | **Thấp** | |
| `battery_monitoring_device_sn` | VARCHAR(255) | **Thấp** | |
| `battery_percentage` | FLOAT | **Thấp** | |
| `battery_threshold` | FLOAT | **Thấp** | |

---

## Phần 4 — Tất cả vấn đề đã rõ

| # | Vấn đề | Giải pháp |
|---|--------|----------|
| 1 | ID type mismatch (INTEGER vs string) | ✅ Dùng `deviceSn` làm `id` trong response |
| 2 | Stream URL: metadata có 1 URL, UI cần 3 | ✅ Giữ trong metadata, thêm `subStreamUrl` + `rtmpUrl`; `streamUrl` đã map `connection_uri` |
| 3 | engines/zone có phải relation table không | ✅ ECMP lưu JSON string trực tiếp trong monitors table → CMP làm tương tự |

---

## Phần 5 — Kế hoạch sửa CMP API

### Bước 1: Thêm columns vào `ai_monitoring_devices`

```sql
-- Ưu tiên cao
ALTER TABLE ai_monitoring_devices
  ADD COLUMN snapshot VARCHAR(255) NULL,
  ADD COLUMN snapshot_created_at DATETIME NULL,
  ADD COLUMN type VARCHAR(255) NULL,
  ADD COLUMN color VARCHAR(255) NULL DEFAULT 'blue',
  ADD COLUMN status VARCHAR(255) NULL DEFAULT 'online',
  ADD COLUMN engines TEXT NULL COMMENT 'JSON array',
  ADD COLUMN engines_require_approval TEXT NULL COMMENT 'JSON array',
  ADD COLUMN zone TEXT NULL COMMENT 'JSON array';

-- Ưu tiên trung bình
ALTER TABLE ai_monitoring_devices
  ADD COLUMN pending_engines TEXT NULL COMMENT 'JSON array',
  ADD COLUMN config TEXT NULL COMMENT 'JSON object';

-- Ưu tiên thấp
ALTER TABLE ai_monitoring_devices
  ADD COLUMN graph TEXT NULL,
  ADD COLUMN rule TEXT NULL,
  ADD COLUMN seq_no_format VARCHAR(255) NULL,
  ADD COLUMN description TEXT NULL,
  ADD COLUMN is_thermal_camera TINYINT(1) DEFAULT 0,
  ADD COLUMN is_video TINYINT(1) DEFAULT 0,
  ADD COLUMN is_drone_video TINYINT(1) DEFAULT 0,
  ADD COLUMN camera_identification VARCHAR(255) NULL,
  ADD COLUMN platform_device_id VARCHAR(255) NULL,
  ADD COLUMN battery_monitoring_device_sn VARCHAR(255) NULL,
  ADD COLUMN battery_percentage FLOAT NULL,
  ADD COLUMN battery_threshold FLOAT NULL;
```

### Bước 2: Thêm `subStreamUrl` + `rtmpUrl` vào metadata DTO

**`src/modules/ai-monitoring/dto/ai-monitoring-device-metadata.dto.ts`**

```typescript
// Thêm 2 fields mới:
subStreamUrl?: string;   // sub_connection_uri
rtmpUrl?: string;        // rtmp_uri
```

### Bước 3: Sửa service transform để trả về ICamera shape

```typescript
// Transform ai_monitoring_device → ICamera shape
{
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
  engines: device.engines ? JSON.parse(device.engines) : [],
  engines_require_approval: device.engines_require_approval ? JSON.parse(device.engines_require_approval) : [],
  pending_engines: device.pending_engines ? JSON.parse(device.pending_engines) : [],
  zone: device.zone ? JSON.parse(device.zone) : [],
  graph: device.graph ? JSON.parse(device.graph) : {},
  rule: device.rule ? JSON.parse(device.rule) : [],
  config: device.config ? JSON.parse(device.config) : {},
  created_at: device.createdAt,
  updated_at: device.updatedAt,
}
```

### Bước 4: Expose endpoint

- Option A — Thêm alias route `/api/monitor` trong CMP trỏ tới `AiMonitoringDevicesService`
- Option B — Giữ nguyên `/api/ai-monitoring/devices`, update FE service layer

---

## Phần 6 — Open API (Push API) — cần cập nhật song song

Data trong `ai_monitoring_devices` **không do CMP tự tạo** — bên ngoài (Solution Provider / viAct) gọi Open API để push vào. Khi thêm column mới vào DB, **phải cập nhật đồng thời các file sau**:

### Controller
**`src/modules/ai-monitoring/controllers/ai-monitoring-devices.controller.ts`**
- Route: `POST /measurementTypes/AI_Monitoring/devices`
- Guard: `OAuth2Guard` + `PermissionGuard` (PERMISSIONS.AI_MONITORING_DEVICE.CREATE)
- Body: `ParseArrayPipe` với `PushAiMonitoringDeviceDto[]` (batch upsert)

### DTOs cần sửa

**`src/modules/ai-monitoring/dto/push.ai-monitoring-device.param.dto.ts`**
- Hiện có: `siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `machineId`, `machineType`, `pushTime`, `metadata`
- Thêm các fields mới dưới dạng `@IsOptional()` để external caller có thể push

**`src/modules/ai-monitoring/dto/ai-monitoring-device-metadata.dto.ts`**
- Hiện có: `remark`, `streamUrl`, `locationDesc`
- **Thêm:** `subStreamUrl` (sub_connection_uri), `rtmpUrl` (rtmp_uri)

### Service — `upsertDevices()`
**`src/modules/ai-monitoring/services/ai-monitoring-devices.service.ts`**
- `bulkCreate(..., { updateOnDuplicate: [...] })` — **thêm tất cả columns mới vào list này**, nếu không push lại sẽ không update được

### Tóm tắt files phải đụng khi thêm column mới

| File | Thay đổi |
|------|---------|
| `ai-monitoring-device.model.ts` | Thêm `@Column` |
| `push.ai-monitoring-device.param.dto.ts` | Thêm `@IsOptional()` field |
| `ai-monitoring-device-metadata.dto.ts` | Thêm nếu field nằm trong metadata |
| `ai-monitoring-devices.service.ts` | Thêm vào `updateOnDuplicate` array |
| Migration SQL | `ALTER TABLE ai_monitoring_devices ADD COLUMN ...` |

---

## Phần 7 — Tóm tắt

| Hạng mục | Chi tiết |
|---------|---------|
| Fields UI cần (ICamera) | ~30 fields |
| Fields đang có trong DB | 11 columns |
| Fields map trực tiếp (không thêm column) | 8 fields (id→deviceSn, name, company_code, timestamps, location, connection_uri) |
| Stream URLs | Giữ trong metadata — thêm `subStreamUrl` + `rtmpUrl` |
| Columns cần thêm vào DB | 22 columns |
| Tất cả vấn đề kỹ thuật | ✅ Đã rõ hết (3/3) |
| Files phải sửa khi thêm column | 5 files |
