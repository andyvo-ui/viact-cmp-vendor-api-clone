# Schema Analysis: CMP Smart Monitoring Devices

## Context

CMP sử dụng `smart_monitoring_devices` table để lưu smart watch data (và các wearable devices khác). Data được push vào từ Solution Provider (viact-cic-service) thông qua Open API.

**Category 4S Type**: `smart-monitoring-device` (prefix: `SM`)

---

## CMP Tables

### Bảng 1: `smart_monitoring_devices`

Lưu device information và worker context.

| Column | Type | Ghi chú |
|--------|------|---------|
| id | INTEGER (PK, auto-increment) | Internal ID — **KHÔNG expose ra ngoài** |
| siteId | VARCHAR(255) | Company code |
| cicSiteId | BIGINT | CIC Site ID (optional) |
| deviceSn | VARCHAR(255) UNIQUE | Serial number — **Identifier chính** |
| deviceName | VARCHAR(255) | Device name |
| pushTime | DATE | Last push time |
| context | JSON | Worker info: `{ workerName, phone, workTrade, ContractorID, ContractorName, Gender, Age }` |
| metadata | JSON | `{ imageUrl?, zoneId?, coordinateSystem?, remark? }` |
| createdAt | DATE | Created timestamp |
| updatedAt | DATE | Updated timestamp |

**Tổng: 10 columns**

**Index**:
- Unique: `(siteId, deviceSn)`, `(cicSiteId, deviceSn)`
- Index: `deviceSn`, `pushTime`

---

### Bảng 2: `smart_monitoring_device_measurements`

Lưu từng measurement point (time-series data).

| Column | Type | Ghi chú |
|--------|------|---------|
| id | INTEGER (PK, auto-increment) | Internal ID |
| siteId | VARCHAR(255) | Company code |
| cicSiteId | BIGINT | CIC Site ID (optional) |
| deviceSn | VARCHAR(255) | Device serial number |
| pushTime | DATE | Push timestamp |
| observedAt | DATE | Actual observation time |
| measurementType | VARCHAR(100) | Type: `heartRate`, `temperature`, `systolic`, `diastolic`, `battery`, `signalStrength`, `location`, `onlineStatus`, etc. |
| dataType | VARCHAR(50) | `String`, `Number`, `Integer` |
| value | TEXT | Value stored as string |
| unit | VARCHAR(50) | Unit of measurement |
| metadata | JSON | `{ zoneId?, coordinateSystem? }` |
| createdAt | DATE | Created timestamp |
| updatedAt | DATE | Updated timestamp |

**Tổng: 13 columns**

**Index**:
- Index: `deviceSn`, `siteId`, `cicSiteId`, `pushTime`, `measurementType`, `observedAt`
- Compound: `(deviceSn, pushTime)`

**Measurement Types (examples)**:
- `heartRate` (BPM)
- `temperature` (°C)
- `systolic` (mmHg)
- `diastolic` (mmHg)
- `battery` (%)
- `signalStrength` (dBm)
- `location` (JSON: `{ latitude, longitude }`)
- `onlineStatus` (boolean)
- `bloodOxygen` (%)
- `stepCount` (count)
- `calorie` (kcal)
- `distanceTravel` (m)

---

### Bảng 3: `smart_monitoring_device_alerts`

Lưu alert events (tương tự ECMP smart watch events).

| Column | Type | Ghi chú |
|--------|------|---------|
| id | INTEGER (PK, auto-increment) | Internal ID |
| siteId | VARCHAR(255) | Company code |
| cicSiteId | BIGINT | CIC Site ID (optional) |
| deviceSn | VARCHAR(255) | Device serial number |
| alertId | VARCHAR(100) | Alert ID (e.g., `SM.alert-001`) |
| alertType | VARCHAR(100) | Alert type: `high_temperature`, `low_heart_rate`, `sos`, `fall`, etc. |
| severity | VARCHAR(50) | `critical`, `warning`, `info` |
| message | TEXT | Alert message |
| timestamp | DATE | Alert timestamp |
| metadata | JSON | Additional alert data |
| createdAt | DATE | Created timestamp |
| updatedAt | DATE | Updated timestamp |

**Tổng: 12 columns**

---

### Bảng 4: `device_latest_measurements`

Cache bảng lưu latest measurement cho mỗi device (để query nhanh).

| Column | Type | Ghi chú |
|--------|------|---------|
| id | INTEGER (PK, auto-increment) | Internal ID |
| deviceSn | VARCHAR(255) | Device serial number |
| measurementType | VARCHAR(100) | Measurement type |
| value | TEXT | Latest value |
| unit | VARCHAR(50) | Unit |
| observedAt | DATE | Latest observation time |
| createdAt | DATE | Created timestamp |
| updatedAt | DATE | Updated timestamp |

**Tổng: 8 columns**

**Index**: `(deviceSn, measurementType)` UNIQUE

---

## CMP Open API (SP Push Data)

Solution Provider push data vào CMP qua Open APIs:

### Push Device API

**Endpoint**: `POST /measurementTypes/smart-monitoring-device/devices`

**Request Body**:
```typescript
{
  siteId: string
  cicSiteId?: number
  deviceSn: string
  deviceName: string
  pushTime: string (ISO 8601)
  context: {
    workerName: string
    phone: string
    workTrade?: string
    ContractorID?: string
    ContractorName?: string
    Gender?: string
    Age?: string
  }
  metadata?: {
    imageUrl?: string
    zoneId?: string
    coordinateSystem?: string
    remark?: string
  }
}
```

**Response**: Success/Error

**Behavior**: Upsert based on `(siteId, deviceSn)` or `(cicSiteId, deviceSn)`

---

### Push Measurements API

**Endpoint**: `POST /measurementTypes/smart-monitoring-device/measurements`

**Request Body**:
```typescript
{
  siteId: string
  cicSiteId?: number
  deviceSn: string
  pushTime: string (ISO 8601)
  observedAt?: string (ISO 8601)
  measurements: [
    {
      type: string         // e.g., 'heartRate', 'temperature'
      dataType: string     // 'String', 'Number', 'Integer'
      value: string
      unit: string
    }
  ]
  metadata?: {
    zoneId?: string
    coordinateSystem?: string
  }
}
```

**Response**: Success/Error

**Behavior**:
1. Insert measurements vào `smart_monitoring_device_measurements`
2. Update `device_latest_measurements` cache
3. Trigger alert rules nếu có

---

## Data Flow

```
Solution Provider (viact-cic-service)
    ↓ Push API
CMP Open API
    ↓
smart_monitoring_devices (upsert device info)
smart_monitoring_device_measurements (insert measurements)
device_latest_measurements (update cache)
    ↓
CMP Internal API
    ↓
ECMP UI (viact-app)
```

---

## Key Differences vs ECMP

### 1. **ID Strategy**

| | ECMP | CMP |
|---|------|-----|
| Primary Key | `id` (UUID = deviceSn) | `id` (auto-increment INTEGER) |
| Identifier | `id` hoặc `sn` (cùng giá trị) | `deviceSn` (string) |
| Expose to UI | `id` | `deviceSn` (id là internal) |

→ **Impact**: CMP phải map `deviceSn` → `id` trong response để UI hiểu.

---

### 2. **Data Structure & Monitoring Data**

| | ECMP | CMP |
|---|------|-----|
| Device info storage | MySQL `smart_watches` (48 columns flat) | MySQL `smart_monitoring_devices` (10 columns normalized) |
| Health data storage | MySQL `smart_watches` (latest) + **ClickHouse** `smart_watch_events` (historical) | MySQL `smart_monitoring_device_measurements` (all time-series) |
| Data model | Flat: columns như `heart_rate`, `temperature`, `blood_oxygen`, etc. | Vertical: rows với `measurementType` + `value` |
| Timestamps | Separate columns: `heart_rate_time`, `temperature_time`, etc. | `observedAt` column cho mỗi measurement |
| Latest values | MySQL `smart_watches` table (updated from ClickHouse) | MySQL `device_latest_measurements` cache |
| Historical queries | **ClickHouse** `smart_watch_events` (fast aggregations) | MySQL `smart_monitoring_device_measurements` (slower, need indexes) |

→ **Impact**:
- **ECMP**: Hybrid architecture (MySQL latest + ClickHouse historical) — optimized performance
- **CMP**: All MySQL — simpler but need careful indexing cho time-series queries
- CMP cần transform từ vertical storage → flat structure cho API response
- Performance: ClickHouse columnar >> MySQL row storage cho time-series analytics

**Example - Monitoring Chart API**:
```
ECMP Query (ClickHouse):
SELECT timestamp, heart_rate, temperature
FROM smart_watch_events
WHERE sn = 'SW001' AND timestamp BETWEEN '...' AND '...'
→ Fast: Columnar scan, 1000ms for 1M rows

CMP Query (MySQL):
SELECT observedAt, measurementType, value
FROM smart_monitoring_device_measurements
WHERE deviceSn = 'SW001'
  AND observedAt BETWEEN '...' AND '...'
  AND measurementType IN ('heartRate', 'temperature')
→ Slower: Row scan, need composite index, 5000ms for 1M rows
```

**Mitigation**:
- Add composite index: `(deviceSn, observedAt, measurementType)`
- Consider data retention policy (delete old measurements)
- Aggregate to hourly/daily summary tables for long-range queries

---

### 3. **Worker/Context Information**

| | ECMP | CMP |
|---|------|-----|
| Worker info | Không có | `context` JSON: workerName, phone, contractor, etc. |
| Purpose | Device tracking only | Device + worker tracking |

→ **Impact**: CMP có thêm data mà ECMP không expect, nhưng không ảnh hưởng (UI ignore).

---

### 4. **Location Tracking**

| | ECMP | CMP |
|---|------|-----|
| GPS | Columns: `longitude`, `latitude`, `location_time` | Measurement type: `location` với value = `{ latitude, longitude }` |
| Location entity | FK to `smart_watch_locations` table | Metadata: `zoneId` |

→ **Impact**: CMP cần convert measurement `location` → flat `longitude`, `latitude`.

---

### 5. **Groups**

| | ECMP | CMP |
|---|------|-----|
| Grouping | `smart_watch_groups` + junction table | Không có |

→ **Impact**: CMP cần implement group feature hoàn toàn mới.

---

### 6. **Alert/Event Tracking**

| | ECMP | CMP |
|---|------|-----|
| Database | **ClickHouse** (`smart_watch_events`, `smart_watch_alert_events`) | **MySQL** (`smart_monitoring_device_alerts`) |
| Event storage | ClickHouse time-series tables (optimized for fast inserts) | MySQL relational table |
| Alert structure | Array of event types in single row | One alert type per row |
| Performance | Columnar storage, fast aggregations | Row storage, slower for large queries |
| Query pattern | Complex time-series analytics | Simple filtering + joins |

→ **Impact**:
- CMP MySQL cần good indexes cho performance tương đương ClickHouse
- CMP đã có alert table, cần map 16 alert types từ ECMP ClickHouse
- Data sync từ ECMP ClickHouse → CMP MySQL (nếu cần dual support)

---

### 7. **Settings**

| | ECMP | CMP |
|---|------|-----|
| Alert settings | `smart_watch_settings` table | Không có (chưa implement) |

→ **Impact**: CMP cần thêm settings table hoặc dùng existing notification settings.

---

### 8. **Messages**

| | ECMP | CMP |
|---|------|-----|
| Messages | `smart_watch_messages` + junction tables | Không có |

→ **Impact**: CMP cần implement message feature hoàn toàn mới nếu cần.

---

## Summary Table: CMP Coverage

| ECMP Feature | CMP Coverage | Notes |
|--------------|-------------|-------|
| Device info (name, SN) | ✅ Có | `smart_monitoring_devices` |
| Health metrics (HR, temp, BP, SpO2) | ✅ Có | `smart_monitoring_device_measurements` |
| GPS location | ✅ Có | Measurement type `location` |
| Battery & signal | ✅ Có | Measurements |
| Latest values cache | ✅ Có | `device_latest_measurements` |
| Alert events | ✅ Có | `smart_monitoring_device_alerts` |
| Worker context | ✅ Có (bonus) | `context` JSON |
| Groups | ❌ Không có | Cần implement |
| Settings | ❌ Không có | Cần implement hoặc reuse notification settings |
| Messages | ❌ Không có | Cần implement nếu UI dùng |
| Locations (entities) | ⚠️ Partial | Có `zoneId` trong metadata, không có table |
| Safety zones | ❌ Không có | `restricted_zones`, `safety_zones` — cần implement |
| Detailed fields | ⚠️ Partial | Thiếu: `in_boundary`, `mode`, `watch_off`, `helmet_off`, v.v. |

---

---

## Data Sync Strategy (ECMP ClickHouse → CMP MySQL)

Nếu cần support cả ECMP và CMP cùng lúc (transition period):

### Option 1: Batch Sync (Recommended for MVP)
```
ECMP ClickHouse smart_watch_events
    ↓ Batch job (every 5 minutes)
CMP MySQL smart_monitoring_device_measurements
```

**Pros**:
- Simple implementation
- Low risk
- Easy rollback

**Cons**:
- 5-minute lag
- Duplicate storage

**Implementation**:
```typescript
// Cron job: Every 5 minutes
const lastSyncTime = await getLastSyncTimestamp();
const events = await clickhouse.query(`
  SELECT * FROM smart_watch_events
  WHERE timestamp > '${lastSyncTime}'
  LIMIT 10000
`);

for (const event of events) {
  // Transform ClickHouse columns → CMP measurements
  const measurements = [];
  if (event.heart_rate) {
    measurements.push({
      measurementType: 'heartRate',
      value: String(event.heart_rate),
      observedAt: event.timestamp,
    });
  }
  // ... other metrics

  await cmpApi.pushMeasurements({
    deviceSn: event.sn,
    measurements,
  });
}
```

---

### Option 2: Stream Processing (For Production Scale)
```
ECMP ClickHouse
    ↓ Materialized View / Kafka
CMP MySQL
```

**Pros**:
- Real-time sync
- Better performance

**Cons**:
- Complex setup
- Need Kafka infrastructure

---

### Option 3: Dual Write (Parallel Processing)
```
MQTT Queue
    ↓
    ├─→ ECMP ClickHouse (existing)
    └─→ CMP MySQL (new)
```

**Pros**:
- No lag
- Independent systems

**Cons**:
- Need modify MQTT consumer
- Double storage cost

---

### Recommendation

**Phase 1 (MVP)**: Option 1 (Batch sync) — simple and safe
**Phase 2 (Production)**: Option 3 (Dual write) — migrate MQTT consumer to write to both
**Phase 3 (Final)**: Remove ECMP ClickHouse, CMP only

---

## Performance Optimization for CMP

### 1. **Indexes** (Critical for time-series queries)
```sql
-- Composite index for measurement queries
CREATE INDEX idx_measurements_query
ON smart_monitoring_device_measurements(deviceSn, observedAt, measurementType);

-- Covering index for latest values
CREATE INDEX idx_measurements_latest
ON smart_monitoring_device_measurements(deviceSn, measurementType, observedAt DESC);

-- Alert queries
CREATE INDEX idx_alerts_query
ON smart_monitoring_device_alerts(deviceSn, timestamp DESC);
```

### 2. **Data Retention Policy**
```sql
-- Delete measurements older than 90 days
DELETE FROM smart_monitoring_device_measurements
WHERE observedAt < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- Archive to S3/cold storage before delete (optional)
```

### 3. **Summary Tables** (For long-range analytics)
```sql
-- Hourly aggregations
CREATE TABLE smart_monitoring_device_measurements_hourly (
  deviceSn VARCHAR(255),
  hour DATETIME,
  measurementType VARCHAR(100),
  avg_value DOUBLE,
  min_value DOUBLE,
  max_value DOUBLE,
  count INT,
  PRIMARY KEY (deviceSn, hour, measurementType)
);

-- Pre-aggregate for fast dashboard queries
```

### 4. **Partitioning** (For very large datasets)
```sql
-- Partition by month
ALTER TABLE smart_monitoring_device_measurements
PARTITION BY RANGE (YEAR(observedAt) * 100 + MONTH(observedAt)) (
  PARTITION p202401 VALUES LESS THAN (202402),
  PARTITION p202402 VALUES LESS THAN (202403),
  -- ...
);
```

---

## Next Steps

1. ✅ Đã phân tích CMP schema (MySQL-only architecture)
2. ✅ Đã so sánh với ECMP (MySQL + ClickHouse hybrid)
3. ✅ Đã đề xuất data sync strategies
4. 🔄 Tiếp theo: Gap analysis (chi tiết từng field thiếu)
5. 🔄 Implementation plan với performance optimization
