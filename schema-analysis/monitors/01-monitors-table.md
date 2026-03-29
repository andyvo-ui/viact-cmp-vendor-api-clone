# Schema Analysis: `monitors` table

## Phần 1 — So sánh CMP vs ECMP

### CMP đang có (`src/database/models/monitor.model.ts` → bảng `monitors`)

| Column | Type | Ghi chú |
|--------|------|---------|
| id | STRING (PK) | |
| company_code | STRING | |
| name | STRING | |
| seq_no_format | STRING | |
| type | STRING | |
| location | STRING | |
| connection_uri | STRING | |
| sub_connection_uri | STRING | |
| rtmp_uri | STRING | |
| snapshot | STRING | |
| snapshot_created_at | DATE | |
| battery_threshold | FLOAT | |
| engines | TEXT (JSON) | |
| engines_require_approval | TEXT (JSON) | |
| graph | TEXT (JSON) | |
| zone | TEXT (JSON) | |
| rule | TEXT (JSON) | |
| color | STRING | |
| status | STRING | |
| sn | STRING | |
| description | TEXT | |
| camera_identification | STRING | |
| platform_device_id | STRING | |
| is_thermal_camera | BOOLEAN | |
| is_video | BOOLEAN | |
| is_drone_video | BOOLEAN | |
| battery_monitoring_device_sn | STRING | |
| battery_percentage | FLOAT | |
| created_at | DATE | |
| updated_at | DATE | |

**Tổng: 29 columns**

---

### ECMP đang có (`src/models/monitor.ts` + `monitors.interface.ts` + `monitors.service.ts`)

Tất cả columns của CMP ở trên, **cộng thêm**:

| Column | Type | Nguồn phát hiện | Mục đích |
|--------|------|----------------|---------|
| disabled | BOOLEAN | `IMonitor` interface | Bật/tắt camera (disable/enable) |
| expiry_date | DATE | `IMonitor` interface | Ngày hết hạn license/camera |
| latest_disabled_at | DATE | `IMonitor` interface | Thời điểm disable gần nhất |
| zabbix_host_id | STRING | `IMonitor` interface | ID host trong hệ thống monitoring Zabbix |
| pending_engines | TEXT (JSON) | `getAll()` attributes list | Danh sách engines đang chờ kích hoạt |
| config | TEXT (JSON) | `getAll()` attributes list | Config tổng quát của camera |
| machine_id | STRING | `getDetectionsCount()` attributes | ID máy (equipment) gắn với camera |
| handling_office | STRING | `getDetectionsCount()` attributes | Văn phòng/phòng ban phụ trách |

**Lưu ý:** DB là shared nên khả năng cao các column này đã tồn tại trong DB thật, chỉ là CMP model chưa khai báo.

---

### CMP đang thiếu so với ECMP

| Column | Mức độ quan trọng | Lý do |
|--------|-----------------|-------|
| `disabled` | **Cao** | UI có feature enable/disable camera, status filter dựa vào field này |
| `expiry_date` | **Cao** | Hiển thị thông tin hết hạn trên dashboard |
| `pending_engines` | **Cao** | FE cần để hiển thị engines đang pending |
| `config` | **Trung bình** | Cấu hình camera, có thể ảnh hưởng nhiều feature |
| `machine_id` | **Trung bình** | Dùng trong analytics/report (getDetectionsCount) |
| `handling_office` | **Trung bình** | Filter/group theo phòng ban |
| `latest_disabled_at` | **Thấp** | Audit trail khi nào bị disable |
| `zabbix_host_id` | **Thấp** | Tích hợp Zabbix, CMP chưa dùng |

---

## Phần 2 — Danh sách fields ECMP có, CMP chưa có

```
1. disabled           TINYINT(1) / BOOLEAN   DEFAULT 0 / false
2. expiry_date        DATETIME               NULL
3. latest_disabled_at DATETIME               NULL
4. zabbix_host_id     VARCHAR(255)           NULL
5. pending_engines    TEXT (JSON array)       DEFAULT '[]'
6. config             TEXT (JSON object)      DEFAULT '{}'
7. machine_id         VARCHAR(255)           NULL
8. handling_office    VARCHAR(255)           NULL
```

---

## Phần 3 — Gợi ý cách lưu các fields còn thiếu

### Phương án A: Thêm từng column riêng lẻ (Recommended)

Ưu điểm:
- Có thể query/filter/index từng field
- Type-safe, dễ validate
- Giống ECMP 100% → không cần sửa logic gì ở service layer

Nhược điểm:
- Cần ALTER TABLE (migration) cho mỗi field
- Nhưng vì DB là shared với ECMP, **các column này khả năng đã tồn tại rồi**, chỉ cần thêm vào model là xong

**Kết luận:** Kiểm tra DB thật xem các column này có tồn tại chưa:

```sql
DESCRIBE monitors;
-- hoặc
SHOW COLUMNS FROM monitors;
```

Nếu có rồi → chỉ cần thêm vào `monitor.model.ts`, không cần migration.

---

### Phương án B: Thêm 1 column `metadata` (JSON blob)

```
metadata   JSON / TEXT   NULL
```

Lưu tất cả fields còn thiếu vào 1 JSON:
```json
{
  "disabled": false,
  "expiry_date": null,
  "latest_disabled_at": null,
  "zabbix_host_id": null,
  "pending_engines": [],
  "config": {},
  "machine_id": null,
  "handling_office": null
}
```

Ưu điểm:
- Chỉ cần 1 ALTER TABLE
- Dễ mở rộng thêm field sau

Nhược điểm:
- Không query/filter được trực tiếp bằng SQL (cần `JSON_EXTRACT`)
- Phải sửa nhiều logic ở FE hoặc service layer để đọc từ nested object
- Không giống ECMP → FE code sẽ khác behavior

---

### Phương án C: Tách field quan trọng ra riêng, phần còn lại vào metadata

Ưu tiên thêm riêng lẻ các field FE đang dùng nhiều:
- `disabled` → column riêng (FE filter, toggle)
- `pending_engines` → column riêng (FE display)
- `config` → column riêng (nhiều logic phụ thuộc)
- `machine_id` → column riêng (dùng trong analytics)

Gộp vào metadata:
- `expiry_date` → metadata (chỉ display, không filter)
- `latest_disabled_at` → metadata (chỉ audit)
- `zabbix_host_id` → metadata (CMP chưa dùng)
- `handling_office` → metadata (display only)

---

## Khuyến nghị cuối

**→ Chạy `SHOW COLUMNS FROM monitors;` trước.** Vì DB là shared ECMP/CMP, các column hầu như đã có. Nếu có → dùng **Phương án A** (thêm vào model, không cần migration). Nếu chưa có → dùng **Phương án C** (hybrid).
