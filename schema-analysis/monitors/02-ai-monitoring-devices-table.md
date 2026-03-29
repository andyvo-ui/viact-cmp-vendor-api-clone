# Schema Analysis: `ai_monitoring_devices` table

## Phần 1 — So sánh CMP vs ECMP

### CMP đang có (`src/database/models/ai-monitoring-device.model.ts` → bảng `ai_monitoring_devices`)

| Column | Type | Nullable | Ghi chú |
|--------|------|----------|---------|
| id | INTEGER (PK, AUTO_INCREMENT) | No | Auto-incrementing ID |
| siteId | VARCHAR(255) | No | Site ID (camelCase — không có `underscored: true`, nên DB column tên là `siteId`) |
| cicSiteId | BIGINT | Yes | CIC Site ID — dùng thay siteId cho CIC integrations |
| deviceSn | VARCHAR(255) | No | Device Serial Number |
| deviceName | VARCHAR(255) | No | Tên thiết bị |
| machineId | VARCHAR(255) | No | ID máy (equipment) gắn với thiết bị |
| machineType | VARCHAR(255) | Yes | Loại máy |
| pushTime | DATETIME | No | Thời điểm thiết bị đẩy data (ISO 8601) |
| metadata | JSON | Yes | Metadata tùy chọn (xem cấu trúc bên dưới) |
| createdAt | DATETIME | No | Auto timestamp |
| updatedAt | DATETIME | No | Auto timestamp |

**Tổng: 11 columns**

**Unique indexes:**
- `uk_ai_monitoring_site_id_sn` — (`siteId`, `deviceSn`)
- `uk_ai_monitoring_cic_site_id_sn` — (`cicSiteId`, `deviceSn`)

**Cấu trúc `metadata` JSON:**
```typescript
interface AiMonitoringDeviceMetadata {
  remark?: string;        // Ghi chú (vd: "Installed at north gate")
  streamUrl?: string;     // URL live stream (flv/rtsp/rtmp/hls)
  locationDesc?: string;  // Mô tả vị trí thiết bị
}
```

**Quan hệ:**
- `HasMany DeviceLatestMeasurement` (via `deviceSn`) — đo lường mới nhất của thiết bị

---

### ECMP đang có (`viact-backend-nestjs`)

**→ ECMP không có model `ai_monitoring_devices`.**

Table này và toàn bộ module `ai-monitoring` là **CMP-specific feature** — được tạo mới trong CMP, không có equivalent trong ECMP backend.

---

## Phần 2 — Danh sách fields ECMP có, CMP chưa có

**Không áp dụng.** Chiều ngược lại: bảng `ai_monitoring_devices` chỉ tồn tại ở CMP. ECMP không có bảng này.

---

## Phần 3 — Lưu ý về naming convention và rủi ro

### Vấn đề: camelCase column names trong DB

Model này **không có `underscored: true`** trong `@Table` decorator. Điều này có nghĩa:

| Property trong code | Column thực trong DB |
|--------------------|---------------------|
| `siteId` | `siteId` (giữ nguyên camelCase) |
| `cicSiteId` | `cicSiteId` |
| `deviceSn` | `deviceSn` |
| `deviceName` | `deviceName` |
| `machineId` | `machineId` |
| `machineType` | `machineType` |
| `pushTime` | `pushTime` |
| `createdAt` | `createdAt` |
| `updatedAt` | `updatedAt` |

**Đây là intentional design** — khác với hầu hết các model khác trong CMP dùng `underscored: true` (snake_case). Nếu table đã tạo với camelCase columns thì không nên sửa.

**Kiểm tra:**
```sql
DESCRIBE ai_monitoring_devices;
-- hoặc
SHOW COLUMNS FROM ai_monitoring_devices;
```

### Vấn đề: siteId vs company_code

Các model khác trong CMP (vd: `monitors`) dùng `company_code`. Model này dùng `siteId` — vì đây là CMP-specific feature được thiết kế để nhận data từ external devices (push API), không phải từ ECMP migration.

**Không cần sửa** — đây là thiết kế riêng của module AI Monitoring.

---

## Khuyến nghị cuối

**Bảng này là CMP-only.** Không cần migration từ ECMP. Chỉ cần kiểm tra:
1. `DESCRIBE ai_monitoring_devices` — xác nhận DB column names đúng là camelCase
2. Nếu column names là snake_case → cần thêm `@Column({ field: 'snake_name' })` vào từng property hoặc thêm `underscored: true` vào `@Table`
