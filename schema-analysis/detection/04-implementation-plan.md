# Implementation Plan: ECMP Detection → CMP AI Monitoring Alerts

**Mục tiêu:** Expose `/api/detection` từ CMP trả data từ `ai_monitoring_device_alerts`, ECMP UI không cần sửa.

**Tham khảo:** `03-mapping-gap-analysis.md`

---

## Tổng quan

```
Phase 1 — DB Schema (thêm missing fields)
Phase 2 — Model & DTO Updates
Phase 3 — Service Layer (transform + IDetection shape)
Phase 4 — Controller (expose /api/detection routes)
Phase 5 — Test & Verify
```

---

## Phase 1 — DB Schema Migration

### Task 1.1 — Thêm missing fields vào `ai_monitoring_device_alerts`

```sql
-- Kiểm tra trước
DESCRIBE cic_cmp_ai_monitoring_device_alerts;

-- Migration
ALTER TABLE cic_cmp_ai_monitoring_device_alerts
  ADD COLUMN attributes JSON NULL COMMENT 'Dynamic metadata (GPS, counts, etc.) — maps to ECMP detection.attributes',
  ADD COLUMN zone JSON NULL COMMENT 'Zone polygon data — maps to ECMP detection.zone',
  ADD COLUMN seqNo VARCHAR(255) NULL COMMENT 'Sequence number — maps to ECMP detection.seq_no',
  ADD COLUMN detectionStatus VARCHAR(50) NULL DEFAULT 'completed' COMMENT 'Processing pipeline status (airetraining/pending/inprogress/completed)',
  ADD COLUMN reason TEXT NULL COMMENT 'Approval/rejection reason',
  ADD COLUMN unread TINYINT(1) NULL DEFAULT 1 COMMENT 'Read status',
  ADD COLUMN approvedBy VARCHAR(255) NULL COMMENT 'Username who approved',
  ADD COLUMN detectionType VARCHAR(255) NULL COMMENT 'Detection category',
  ADD COLUMN licensePlate VARCHAR(255) NULL COMMENT 'OCR license plate';

-- Verify
DESCRIBE cic_cmp_ai_monitoring_device_alerts;
```

> **Lưu ý:** Column `alertStatus` giữ nguyên (0/1/2). Thêm `approved` logic vào service layer (map khi query/update).

---

## Phase 2 — Model & DTO Updates

### Task 2.1 — Cập nhật model `AiMonitoringDeviceAlert` ✅ DONE

Đã thêm vào `src/database/models/ai-monitoring-alert.model.ts`:
`attributes`, `zone`, `seqNo`, `detectionStatus`, `reason`, `unread`, `approvedBy`, `detectionType`, `licensePlate`, `coverClosed`

### Task 2.2 — Thêm fields vào Push DTO ✅ DONE

**File:** `src/modules/ai-monitoring/dto/push.ai-alert.param.dto.ts`

Thêm `@IsOptional()` fields để SP có thể push:
- `attributes?: object`
- `zone?: object`
- `seqNo?: string`
- `detectionStatus?: string`
- `detectionType?: string`
- `licensePlate?: string`

---

## Phase 3 — Service Layer

### Task 3.1 — Thêm `toDetectionShape()` + detection methods ✅ DONE

**File:** `src/modules/ai-monitoring/services/ai-monitoring-alerts.service.ts`

```typescript
private toDetectionShape(alert: AiMonitoringDeviceAlert): object {
  return {
    id: alert.alertId,
    timestamp: alert.alertTime,
    approved: this.mapAlertStatusToApproved(alert.alertStatus),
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
    cover_closed: false,
    alert_level: alert.alertLevel,
    alert_message: alert.alertMessage,
    created_at: alert.createdAt,
    updated_at: alert.updatedAt,
  };
}

private mapAlertStatusToApproved(alertStatus: number): string {
  if (alertStatus === 0) return 'no';
  return 'yes';  // 1=Processing, 2=Processed → both 'yes'
}
```

### Task 3.2 — Thêm methods cho ECMP detection endpoints ✅ DONE

| Method | Logic |
|--------|-------|
| `findAllAsDetections(company_code, query)` | Query by siteId=company_code + filters (period_from/to, monitor_id=deviceSn, approved→alertStatus, engine→alertType, page, limit) → map toDetectionShape |
| `findOneAsDetection(alertId, company_code)` | Find by alertId AND siteId=company_code → map toDetectionShape |
| `findPublicDetection(alertId)` | Find by alertId (no auth) → map toDetectionShape |
| `updateDetection(alertId, company_code, body)` | Update fields: approved→alertStatus, reason, unread, etc. → return toDetectionShape |
| `deleteDetection(alertId, company_code)` | Delete by alertId AND siteId=company_code |
| `bulkUpdateDetections(ids, status, company_code)` | PATCH multiple: ids=alertIds, status→approved mapping |

---

## Phase 4 — Controller

### Task 4.1 — Tạo Detection Controller mới ✅ DONE

**File mới:** `src/modules/ai-monitoring/controllers/ai-monitoring-detection.controller.ts`

**Base path:** `/api/detection` (giống ECMP)

| Method | Route | Auth | Handler |
|--------|-------|------|---------|
| GET | `/` | UmsAuthGuard | `findAllAsDetections(query, user.company_code)` |
| GET | `/unauthenticated/:id` | None | `findPublicDetection(id)` |
| GET | `/:id` | UmsAuthGuard | `findOneAsDetection(id, user.company_code)` |
| PUT | `/:id` | UmsAuthGuard | `updateDetection(id, user.company_code, body)` |
| PATCH | `/multiple` | UmsAuthGuard | `bulkUpdateDetections(ids, status, user.company_code)` |
| DELETE | `/:id` | UmsAuthGuard | `deleteDetection(id, user.company_code)` |

> **Lưu ý ordering:** Route `/unauthenticated/:id` phải khai báo TRƯỚC `/:id` để tránh conflict.

### Task 4.2 — Register controller trong AiMonitoringModule ✅ DONE

**File:** `src/modules/ai-monitoring/ai-monitoring.module.ts`

Thêm `AiMonitoringDetectionController` vào `controllers` array.

---

## Phase 5 — Test & Verify

### Task 5.1 — Kiểm tra response shape

```
GET /api/detection?company_code=<code>&period_from=<iso>&period_to=<iso>
```

So sánh với ECMP response:
- `id` = `alertId` (string)
- `monitor_id` = `deviceSn`
- `engine` = `alertType`
- `approved` = `'yes'` hoặc `'no'` (không có `'rejected'`/`'expired'` nếu chưa add)
- `image_url` = `metadata.imageUrl`
- `video_url` = `videoUrl`

### Task 5.2 — Kiểm tra ECMP UI

- Mở Detection/Alert page → danh sách hiển thị
- Approve/reject detection → status cập nhật đúng
- Bulk update → hoạt động

---

## Dependency & Order

```
Task 1.1 → Task 2.1 → Task 3.1 → Task 3.2 → Task 4.1 → Task 5.1
Task 2.2 → Task 3.2
```

---

## Files sẽ bị thay đổi

| File | Task | Loại thay đổi |
|------|------|---------------|
| DB migration SQL | 1.1 | ALTER TABLE |
| `src/database/models/ai-monitoring-alert.model.ts` | 2.1 | Thêm @Column |
| `src/modules/ai-monitoring/dto/push.ai-alert.param.dto.ts` | 2.2 | Thêm @IsOptional fields |
| `src/modules/ai-monitoring/services/ai-monitoring-alerts.service.ts` | 3.1, 3.2 | Thêm toDetectionShape + methods |
| `src/modules/ai-monitoring/controllers/ai-monitoring-detection.controller.ts` | 4.1 | Tạo mới |
| `src/modules/ai-monitoring/ai-monitoring.module.ts` | 4.2 | Register controller |

---

## Known Gaps / Cần Confirm

| Gap | Mô tả | Quyết định cần |
|-----|-------|---------------|
| `approved='rejected'/'expired'` | CMP không có, UI có thể gửi — hiện tại bị ignore | Thêm enum value cho alertStatus nếu UI cần |
| `GET /api/dashboard/alerts-summary` | ECMP UI dùng cho stats widget | Tạo endpoint mới hay map sang chart API? |
| `GET /api/comments/detection/:id` | Comments system | CMP có module comments không? |
| `POST /api/detection/:id/sync` | DzassLite sync | ⏭️ Skip — không liên quan AI Monitoring |
| `GET /api/detection/approval-detections` | Approval workflow | UI có dùng không? Cần check |
| Task 1.1 — ALTER TABLE | SQL migration chưa chạy trên DB thực tế | Chạy migration khi deploy |
| Task 2.2 — Push DTO | SP chưa có fields mới để push | Cần add DTO fields cho SP integration |
