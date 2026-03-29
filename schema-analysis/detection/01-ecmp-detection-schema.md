# ECMP Detection — Schema & Endpoints

## 1. Database Model: `detections` table

**File:** `viact-backend-nestjs/src/models/detection.ts`

| Column | Type | Notes |
|--------|------|-------|
| `id` | string | PK |
| `timestamp` | Date | Detection timestamp |
| `unread` | boolean | Read status |
| `alert` | boolean | Default scope: `alert=true` |
| `approved` | string | `'yes'` / `'no'` / `'rejected'` / `'expired'` — default scope: `'yes'` |
| `monitor_id` | string | FK → monitors.id (= deviceSn bên CMP) |
| `engine` | string | FK → Engine (engine ID/name) |
| `image_url` | string | Detection snapshot |
| `video_url` | string | Detection video clip |
| `approved_by` | string | Username who approved |
| `cover_closed` | boolean | |
| `seq_no` | string | Sequence number |
| `status` | enum | `airetraining` / `pending` / `inprogress` / `completed` |
| `reason` | string | Approval/rejection reason |
| `zone` | JSON | Zone polygon data |
| `attributes` | JSON | Dynamic metadata (GPS, counts, etc.) |
| `license_plate` | string | OCR result |
| `type` | string | Detection category |
| `created_at` | Date | |
| `updated_at` | Date | |

**Default Scope (for_user):** `approved='yes'`, `alert=true`, engine not `unstable-stream`, Engine.show_on_home=true

---

## 2. ECMP Backend Endpoints

**Base path:** `/api/detection`

| Method | Path | Params | Handler |
|--------|------|--------|---------|
| GET | `/api/detection` | `period_from`, `period_to`, `monitor_id`, `timezone`, `approved`, `status`, `user_feedback_status`, `engine`, `page`, `limit`, `order`, `order_by`, `q` | Paginated detection list |
| GET | `/api/detection/:id` | path: `id` | Single detection |
| GET | `/api/detection/unauthenticated/:id` | path: `id` | Public detection (no auth) |
| GET | `/api/detection/approval-detections` | `period_from`, `period_to`, `timezone`, `page`, `limit`, `search_by`, `search_value`, `approved`, `id`, `orderBy` | Approval workflow list |
| PUT | `/api/detection/:id` | path: `id`, body: any | Update detection |
| PATCH | `/api/detection/multiple` | body: `{ ids: string[], status: string }` | Bulk status update |
| DELETE | `/api/detection/:id` | path: `id` | Delete detection |
| POST | `/api/detection/:id/sync` | path: `id` | Sync detection with video (DzassLite) |
| PUT | `/api/detection/:id/invalid-comment` | path: `id`, body: `{ reason: string }` | Update invalid reason |
| POST | `/api/detection/download/videos` | body: `{ ids, archive_prefix? }` | Download video URLs |
| POST | `/api/detection/shareable-detections` | body | Generate shareable URLs |
| PATCH | `/api/detection/bulk-captions` | body: `{ captions: { [id]: string } }` | Bulk update captions |

---

## 3. ECMP UI API Calls (from ApiStore.tsx)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/detection` | Dashboard detection list |
| PUT | `/api/detection/:id` | Update detection |
| DELETE | `/api/detection/:id` | Delete detection |
| PUT | `/api/dashboard/detection-status/:status` | Bulk approval update |
| GET | `/api/dashboard/alerts-summary` | Alerts summary stats |
| GET | `/api/comments/detection/:id` | Get comments for detection |
| POST | `/api/comments` | Post comment |

---

## 4. IDetection Shape (ECMP UI expects)

```typescript
{
  id: string,
  timestamp: Date,
  approved: 'yes' | 'no' | 'rejected' | 'expired',
  alert: boolean,
  monitor_id: string,         // deviceSn
  engine: string,             // engine/alertType
  image_url: string,
  video_url: string,
  seq_no: string,
  status: 'airetraining' | 'pending' | 'inprogress' | 'completed',
  reason: string,
  zone: object | null,
  attributes: object | null,
  license_plate: string,
  type: string,
  unread: boolean,
  approved_by: string,
  // Relations (often included):
  monitor: ICamera,           // full monitor object
  engineDetail: IEngine,
  telegram_event: object,
  created_at: Date,
  updated_at: Date,
}
```
