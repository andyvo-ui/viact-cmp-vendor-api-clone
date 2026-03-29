# Gap Analysis: ECMP Detection ↔ CMP AI Monitoring Alerts

## 1. Field Mapping

| ECMP `detections` | CMP `ai_monitoring_device_alerts` | Gap | Ghi chú |
|-------------------|-----------------------------------|-----|---------|
| `id` | `alertId` | ✅ Direct map | `alertId` IS the detection id |
| `timestamp` | `alertTime` | ✅ Direct map | |
| `monitor_id` | `deviceSn` | ✅ Direct map | |
| `engine` | `alertType` | ✅ Direct map | alertType IS the engine |
| `image_url` | `metadata.imageUrl` | ⚠️ Nested | Extract từ metadata khi trả về |
| `video_url` | `videoUrl` | ✅ Direct map | |
| `approved` | `alertStatus` | ⚠️ Map logic | 0→`'no'`, 1→`'yes'`, 2→`'yes'` |
| `alert` | *(implicit)* | ✅ Luôn `true` | AI alerts luôn là alert |
| `unread` | `unread` (BOOLEAN, default true) | ✅ Column added | |
| `status` | `detectionStatus` (VARCHAR(50), default 'completed') | ✅ Column added | `airetraining/pending/inprogress/completed` |
| `seq_no` | `seqNo` (VARCHAR(255)) | ✅ Column added | |
| `reason` | `reason` (TEXT) | ✅ Column added | |
| `zone` | `zone` (JSON) | ✅ Column added | |
| `attributes` | `attributes` (JSON) | ✅ Column added | |
| `license_plate` | `licensePlate` (VARCHAR(255)) | ✅ Column added | |
| `type` | `detectionType` (VARCHAR(255)) | ✅ Column added | |
| `approved_by` | `approvedBy` (VARCHAR(255)) | ✅ Column added | |
| `cover_closed` | `coverClosed` (BOOLEAN, default false) | ✅ Column added | |
| *(không có)* | `alertLevel` | 🆕 CMP only | 0=Notification, 1=Major, 2=Critical |
| *(không có)* | `alertMessage` | 🆕 CMP only | Multilingual JSON |
| *(không có)* | `handleTime` | 🆕 CMP only | |
| *(không có)* | `pushTime` | 🆕 CMP only | |
| `created_at` | `createdAt` | ✅ Map trực tiếp | |
| `updated_at` | `updatedAt` | ✅ Map trực tiếp | |

---

## 2. Endpoint Gap Analysis

### ECMP UI gọi những gì?

| ECMP UI Endpoint | CMP Status | Ghi chú |
|-----------------|------------|---------|
| `GET /api/detection` | ✅ DONE | `AiMonitoringDetectionController.findAll` → `findAllAsDetections` |
| `GET /api/detection/:id` | ✅ DONE | `AiMonitoringDetectionController.findOne` → `findOneAsDetection` |
| `GET /api/detection/unauthenticated/:id` | ✅ DONE | `AiMonitoringDetectionController.findPublic` → `findPublicDetection` |
| `PUT /api/detection/:id` | ✅ DONE | `AiMonitoringDetectionController.update` → `updateDetection` |
| `PATCH /api/detection/multiple` | ✅ DONE | `AiMonitoringDetectionController.bulkUpdate` → `bulkUpdateDetections` |
| `DELETE /api/detection/:id` | ✅ DONE | `AiMonitoringDetectionController.remove` → `deleteDetection` |
| `GET /api/detection/approval-detections` | ❌ Pending | Cần confirm UI có dùng không |
| `PUT /api/detection/:id/invalid-comment` | ❌ Pending | Cần confirm UI có dùng không |
| `POST /api/detection/:id/sync` | ⏭️ Skip | DzassLite sync — không liên quan AI Monitoring |
| `GET /api/dashboard/alerts-summary` | ❌ Pending | CMP có chart APIs khác, cần confirm mapping |
| `GET /api/comments/detection/:id` | ❌ Pending | Cần confirm CMP có module comments không |
| `POST /api/comments` | ❌ Pending | Cần confirm |

### CMP có nhưng ECMP UI không dùng trực tiếp

| CMP Endpoint | Trạng thái |
|-------------|-----------|
| `GET /cmp/ai-monitoring/alerts` | CMP-only query API (không phải ECMP URL) |
| `GET /cmp/ai-monitoring/alerts/charts/*` | CMP-only chart APIs |
| `POST /measurementTypes/AI_Monitoring/alerts` | SP push API — giữ nguyên |

---

## 3. Schema Mismatch — `approved` vs `alertStatus`

**Đã implement** (confirmed by user):

| ECMP `approved` | CMP `alertStatus` | Map |
|-----------------|-------------------|-----|
| `'yes'` | 1 hoặc 2 | alertStatus !== 0 → 'yes' |
| `'no'` | 0 | alertStatus === 0 → 'no' |
| `'rejected'` | Không có | ⚠️ Chưa support — ECMP UI có thể gửi, CMP sẽ ignore |
| `'expired'` | Không có | ⚠️ Chưa support |

**Khi ECMP UI update:**
- `approved='yes'` → set `alertStatus=1`
- `approved='no'` → set `alertStatus=0`
- `approved='rejected'` / `'expired'` → hiện tại không map (todo nếu UI cần)

---

## 4. Missing Fields — ✅ All Added

Tất cả missing fields đã được thêm vào model `AiMonitoringDeviceAlert`:

| Field | Column trong DB | DB Type |
|-------|----------------|---------|
| `attributes` | `attributes` | JSON |
| `zone` | `zone` | JSON |
| `seq_no` | `seqNo` | VARCHAR(255) |
| `status` | `detectionStatus` | VARCHAR(50) |
| `reason` | `reason` | TEXT |
| `unread` | `unread` | BOOLEAN |
| `approved_by` | `approvedBy` | VARCHAR(255) |
| `type` | `detectionType` | VARCHAR(255) |
| `license_plate` | `licensePlate` | VARCHAR(255) |
| `cover_closed` | `coverClosed` | BOOLEAN |

> **Note:** SQL migration (ALTER TABLE) cần chạy trên DB thực tế — xem `04-implementation-plan.md` Phase 1.

**`image_url`:** Không cần column riêng — extract từ `metadata.imageUrl` khi trả về response.

---

## 5. IDetection Shape — Implemented

Response từ `toDetectionShape()` trong `ai-monitoring-alerts.service.ts`:

```typescript
{
  id: alert.alertId,
  timestamp: alert.alertTime,
  approved: alertStatus === 0 ? 'no' : 'yes',
  alert: true,
  monitor_id: alert.deviceSn,
  engine: alert.alertType,
  image_url: (alert.metadata as any)?.imageUrl ?? '',
  video_url: alert.videoUrl ?? '',
  seq_no: alert.seqNo ?? '',
  status: alert.detectionStatus ?? 'completed',
  reason: alert.reason ?? '',
  zone: alert.zone ?? null,
  attributes: alert.attributes ?? null,
  license_plate: alert.licensePlate ?? '',
  type: alert.detectionType ?? '',
  unread: alert.unread ?? false,
  approved_by: alert.approvedBy ?? '',
  cover_closed: alert.coverClosed ?? false,
  // CMP-extra fields (không phá UI nhưng thêm context):
  alert_level: alert.alertLevel,
  alert_message: alert.alertMessage,
  created_at: alert.createdAt,
  updated_at: alert.updatedAt,
}
```
