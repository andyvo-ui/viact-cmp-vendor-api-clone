# Gap Analysis: CMP Smart Monitoring Device → ECMP Smart Watch API

**Mục tiêu**: Map CMP `smart_monitoring_devices` + `measurements` sang ECMP UI API shape (`ISmartWatch`), giữ nguyên UI code.

**Data Source Mapping**:
- **ECMP Current**: MySQL `smart_watches` (latest values) + **ClickHouse** `smart_watch_events` (historical) + **ClickHouse** `smart_watch_alert_events`
- **CMP Target**: MySQL `smart_monitoring_devices` + MySQL `smart_monitoring_device_measurements` + MySQL `smart_monitoring_device_alerts`
- **Key Change**: ClickHouse time-series → MySQL relational (all data in MySQL)

---

## Phần 1: Fields CMP Đã Có (SP Đã Mapping) — Giữ Nguyên

**Note**: Những fields này đã được **Solution Provider (viact-cic-service)** push vào CMP qua Open API, không cần bổ sung.

### 1.1. Device Basic Info (từ `smart_monitoring_devices`)

| ISmartWatch field | CMP Table | CMP Column | SP Push? | Transform | Ghi chú |
|-------------------|-----------|-----------|---------|-----------|---------|
| `id` | `smart_monitoring_devices` | `deviceSn` | ✅ SP push | Direct map | ECMP dùng SN làm id |
| `sn` | `smart_monitoring_devices` | `deviceSn` | ✅ SP push | Direct map | Duplicate của id |
| `company_code` | `smart_monitoring_devices` | `siteId` | ✅ SP push | Direct map | Company identifier |
| `name` | `smart_monitoring_devices` | `deviceName` | ✅ SP push | Direct map | Device name |
| `created_at` | `smart_monitoring_devices` | `createdAt` | ✅ Auto | camelCase → snake_case | Auto timestamp |
| `updated_at` | `smart_monitoring_devices` | `updatedAt` | ✅ Auto | camelCase → snake_case | Auto timestamp |
| `timestamp` | `smart_monitoring_devices` | `pushTime` | ✅ SP push | Direct map | Latest push time |

**Total: 7 fields** — ✅ **SP đã push**, CMP đã có sẵn, chỉ cần rename trong API response.

**SP API Used**:
```typescript
POST /measurementTypes/smart-monitoring-device/devices
{
  siteId: string,           // → company_code
  deviceSn: string,         // → id, sn
  deviceName: string,       // → name
  pushTime: string,         // → timestamp
  context: {...},
  metadata: {...}
}
```

---

## Phần 2: Fields Từ Measurements (Time-Series → Flat)

CMP lưu measurements dạng time-series (rows), ECMP expect flat structure (columns).

### 2.1. Health Metrics

| ISmartWatch field | Measurement type | dataType | unit | Transform |
|-------------------|-----------------|----------|------|-----------|
| `heart_rate` | `heartRate` | Number | BPM | ✅ Parse value to number |
| `temperature` | `temperature` | Number | °C | ✅ Parse value to number |
| `blood_oxygen` | `bloodOxygen` | Number | % | ✅ Parse value to number |
| `blood_pressure_systolic` | `systolic` | Number | mmHg | ✅ Parse value to number |
| `blood_pressure_diastolic` | `diastolic` | Number | mmHg | ✅ Parse value to number |
| `step_count` | `stepCount` | Integer | count | ✅ Parse value to integer |
| `calorie` | `calorie` | Number | kcal | ✅ Parse value to number |
| `distance_travel` | `distanceTravel` | Number | m | ✅ Parse value to number |
| `fatigue` | `fatigue` | Number | score | ✅ Parse value to number |
| `on_body` | `onBody` | Integer | 0/1 | ✅ Parse to boolean |

**Total: 10 fields** — Query từ `device_latest_measurements` hoặc `smart_monitoring_device_measurements`.

### 2.2. Timestamps cho Metrics (ECMP expect separate timestamps)

ECMP có timestamp cho mỗi metric:
- `heart_rate_time`
- `temperature_time`
- `blood_oxygen_time`
- `blood_pressure_systolic_time`
- `blood_pressure_diastolic_time`
- `on_body_time`

→ CMP lưu `observedAt` trong `measurements` table.

**Strategy**:
1. **Option A**: Lấy từ `device_latest_measurements.observedAt` cho mỗi type
2. **Option B**: Thêm column `observedAt` vào cache table để query nhanh

→ **Recommend Option A** (dùng existing data).

### 2.3. Location (GPS)

| ISmartWatch field | Measurement type | Transform |
|-------------------|-----------------|-----------|
| `longitude` | `location` | ✅ Parse JSON value → `{ latitude, longitude }` |
| `latitude` | `location` | ✅ Parse JSON value → `{ latitude, longitude }` |

**Example measurement value**:
```json
{
  "type": "location",
  "dataType": "String",
  "value": "{\"latitude\": 22.32232, \"longitude\": 114.17722}",
  "unit": "coordinate"
}
```

### 2.4. Device Status

| ISmartWatch field | Measurement type | Transform |
|-------------------|-----------------|-----------|
| `battery` | `battery` | ✅ Parse value to number |
| `rssi` | `signalStrength` | ✅ Parse value to string/number |
| `isConnected` | `onlineStatus` | ✅ Parse value to boolean |

---

## Phần 3: Fields Thiếu Trong CMP (Cần Thêm Vào)

### 3.1. Device Configuration & Display

| ISmartWatch field | Type | Mức độ cần | Ghi chú |
|-------------------|------|-----------|---------|
| `description` | STRING | **Trung bình** | Device description — thêm vào `smart_monitoring_devices.metadata` hoặc column mới |
| `color` | STRING | **Cao** | UI display color — thêm column mới |
| `type` | STRING | **Cao** | Device type (default: `'smart_watch'`) — thêm column mới hoặc hardcode |
| `mode` | STRING | **Thấp** | Device mode — có thể thêm vào metadata |

**Recommendation**:
```typescript
// Thêm vào smart_monitoring_devices.metadata
{
  ...existing,
  description?: string
  color?: string  // default: 'blue'
  type?: string   // default: 'smart_watch'
  mode?: string
}
```

### 3.2. Event/Alert Fields

| ISmartWatch field | Type | Mức độ cần | Ghi chú |
|-------------------|------|-----------|---------|
| `event` | STRING | **Cao** | Latest event type — lấy từ `smart_monitoring_device_alerts` (latest) |
| `status` | ENUM | **Cao** | Device status: `ACTIVE`/`IDLE`/`INACTIVE` hoặc event-based — compute từ alerts + measurements |
| `action` | ANY | **Thấp** | Event action data — có thể ignore hoặc lấy từ alert metadata |

**Strategy**:
- Query latest alert từ `smart_monitoring_device_alerts` → `event` field
- Compute `status`:
  - Nếu có alert trong X phút → `ACTIVE`
  - Nếu có measurement trong Y phút nhưng không có alert → `IDLE`
  - Nếu không có measurement gần đây → `INACTIVE`

### 3.3. Boolean Alert Flags

ECMP có boolean fields cho từng alert type (để UI check nhanh):

| ISmartWatch field | Measurement/Alert type | Mức độ cần | Strategy |
|-------------------|----------------------|-----------|----------|
| `standstill` | `standstill` | **Cao** | Measurement hoặc alert type |
| `sos` | `sos` | **Cao** | Alert type |
| `fall` | `fall` | **Cao** | Alert type |
| `health_abnormal` | `health_abnormal` | **Cao** | Alert type |
| `watch_off` | `watch_off` | **Cao** | Alert type |
| `helmet_off` | `helmet_off` | **Cao** | Alert type |
| `clock_in` | `clock_in` | **Trung bình** | Measurement hoặc alert type |
| `area_in` | `area_in` | **Trung bình** | Alert type |
| `geo_fence` | `geo_fence` | **Trung bình** | Alert type |

**Strategy**:
1. Add measurement types cho `standstill`, `clock_in` (boolean values)
2. Query latest alerts với types: `sos`, `fall`, `health_abnormal`, `watch_off`, `helmet_off`, `area_in`, `geo_fence`
3. Set field = `true` nếu alert tồn tại trong timeframe (e.g., 10 minutes)

**Example implementation**:
```typescript
const recentAlerts = await getRecentAlerts(deviceSn, 10); // 10 minutes
smartWatch.sos = recentAlerts.some(a => a.alertType === 'sos');
smartWatch.fall = recentAlerts.some(a => a.alertType === 'fall');
// ...
```

### 3.4. Location & Geo-Fence

| ISmartWatch field | Type | Mức độ cần | Ghi chú |
|-------------------|------|-----------|---------|
| `location_id` | STRING (FK) | **Trung bình** | Reference to location — map từ `metadata.zoneId` hoặc thêm column |
| `location_timeout` | INTEGER | **Trung bình** | Timeout value — thêm column hoặc metadata |
| `location_timeout_unit` | STRING | **Trung bình** | Timeout unit — thêm column hoặc metadata |
| `health_event_timeout` | INTEGER | **Trung bình** | Health event timeout — thêm column hoặc metadata |

**Recommendation**:
```typescript
// Thêm vào smart_monitoring_devices.metadata
{
  ...existing,
  location_id?: string       // zoneId hoặc FK
  location_timeout?: number
  location_timeout_unit?: string  // 'minutes', 'hours'
  health_event_timeout?: number   // minutes
}
```

### 3.5. Safety Zones (JSON Arrays)

| ISmartWatch field | Type | Mức độ cần | Ghi chú |
|-------------------|------|-----------|---------|
| `in_boundary` | TEXT (JSON) | **Cao** | Boundary check status — thêm column hoặc metadata |
| `restricted_zones` | TEXT (JSON) | **Cao** | Restricted zone data — thêm column hoặc metadata |
| `safety_zones` | TEXT (JSON) | **Cao** | Safety zone data — thêm column hoặc metadata |

**Example structure**:
```json
{
  "in_boundary": { "status": true, "timestamp": "2024-03-29T10:00:00Z" },
  "restricted_zones": [
    { "zoneId": "zone-1", "name": "Danger Area", "status": "outside" }
  ],
  "safety_zones": [
    { "zoneId": "zone-2", "name": "Safe Zone", "status": "inside" }
  ]
}
```

**Storage options**:
- **Option A**: Thêm 3 columns vào `smart_monitoring_devices` (như ECMP)
- **Option B**: Lưu trong `metadata` JSON (flexible nhưng không query được)
- **Option C**: Tách table riêng `smart_monitoring_device_zones`

→ **Recommend Option A** (giống ECMP, dễ migrate).

### 3.6. Groups (Many-to-Many)

ECMP có feature groups cho smart watches:

| ISmartWatch field | Type | Mức độ cần | Ghi chú |
|-------------------|------|-----------|---------|
| `groups` | `ISmartWatchGroup[]` | **Cao** | Array of groups — cần implement hoàn toàn |

**Required tables** (không có trong CMP):
```sql
CREATE TABLE smart_monitoring_device_groups (
  id VARCHAR(36) PRIMARY KEY,
  siteId VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  is_deleted BOOLEAN DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_site_id (siteId)
);

CREATE TABLE smart_monitoring_device_group_devices (
  deviceSn VARCHAR(255) NOT NULL,
  groupId VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (deviceSn, groupId),
  FOREIGN KEY (deviceSn) REFERENCES smart_monitoring_devices(deviceSn),
  FOREIGN KEY (groupId) REFERENCES smart_monitoring_device_groups(id)
);
```

**Required APIs**:
- `GET /smart-monitoring-devices/groups` — List groups
- `POST /smart-monitoring-devices/groups` — Create group
- `PUT /smart-monitoring-devices/groups/:id` — Update group
- `DELETE /smart-monitoring-devices/groups/:id` — Delete group
- `GET /smart-monitoring-devices/groups/:id` — Get group with devices

---

## Phần 4: Fields CMP Có Thêm (Không Có Trong ECMP)

CMP có thêm `context` data (worker information) mà ECMP không expect:

| CMP field | Có trong ECMP? | Impact |
|-----------|---------------|--------|
| `context.workerName` | ❌ | UI sẽ ignore (không ảnh hưởng) |
| `context.phone` | ❌ | UI sẽ ignore |
| `context.workTrade` | ❌ | UI sẽ ignore |
| `context.ContractorID` | ❌ | UI sẽ ignore |
| `context.ContractorName` | ❌ | UI sẽ ignore |
| `context.Gender` | ❌ | UI sẽ ignore |
| `context.Age` | ❌ | UI sẽ ignore |

→ **No impact** — UI không expect các fields này, sẽ tự động ignore. CMP có thể giữ nguyên hoặc exclude khi trả response.

---

## Phần 5: Summary - Tất Cả Fields Cần Thêm

### 5.1. Thêm Vào `smart_monitoring_devices` Table

#### Option A: Thêm columns riêng lẻ (Recommended)

```sql
ALTER TABLE smart_monitoring_devices
  -- Display & config
  ADD COLUMN description TEXT NULL COMMENT 'Device description',
  ADD COLUMN color VARCHAR(50) DEFAULT 'blue' COMMENT 'UI display color',
  ADD COLUMN type VARCHAR(100) DEFAULT 'smart_watch' COMMENT 'Device type',
  ADD COLUMN mode VARCHAR(100) NULL COMMENT 'Device mode',

  -- Location & timeouts
  ADD COLUMN location_id VARCHAR(255) NULL COMMENT 'Location/zone ID',
  ADD COLUMN location_timeout INTEGER NULL COMMENT 'Location timeout value',
  ADD COLUMN location_timeout_unit VARCHAR(20) DEFAULT 'minutes' COMMENT 'Timeout unit',
  ADD COLUMN health_event_timeout INTEGER DEFAULT 10 COMMENT 'Health event timeout (minutes)',

  -- Safety zones (JSON)
  ADD COLUMN in_boundary TEXT NULL COMMENT 'Boundary check status (JSON)',
  ADD COLUMN restricted_zones TEXT NULL COMMENT 'Restricted zone data (JSON array)',
  ADD COLUMN safety_zones TEXT NULL COMMENT 'Safety zone data (JSON array)',

  -- Latest event
  ADD COLUMN latest_event VARCHAR(100) NULL COMMENT 'Latest event type',
  ADD COLUMN computed_status VARCHAR(50) NULL COMMENT 'Computed device status: ACTIVE/IDLE/INACTIVE';
```

**Total: 13 new columns**

#### Option B: Extend metadata JSON (Flexible but not queryable)

```typescript
// smart_monitoring_devices.metadata
{
  // Existing
  imageUrl?: string
  zoneId?: string
  coordinateSystem?: string
  remark?: string

  // New
  description?: string
  color?: string
  type?: string
  mode?: string
  location_id?: string
  location_timeout?: number
  location_timeout_unit?: string
  health_event_timeout?: number
  in_boundary?: any
  restricted_zones?: any[]
  safety_zones?: any[]
  latest_event?: string
  computed_status?: string
}
```

→ **Recommend Option A** (performance + query-able + giống ECMP).

### 5.2. Thêm Measurement Types Mới

Nếu SP chưa push, cần thêm:

| Measurement type | dataType | unit | Description |
|-----------------|----------|------|-------------|
| `standstill` | Integer | 0/1 | Standstill detection |
| `clock_in` | Integer | 0/1 | Clock-in status |

→ Thông báo cho SP team để push measurements này.

### 5.3. Thêm Alert Types Mới

Mapping với ECMP event types:

| ECMP event type | CMP alert type | Severity |
|----------------|---------------|----------|
| `high_temperature` | `high_temperature` | warning |
| `low_temperature` | `low_temperature` | warning |
| `high_heart_rate` | `high_heart_rate` | warning |
| `low_heart_rate` | `low_heart_rate` | warning |
| `low_battery` | `low_battery` | info |
| `standstill` | `standstill` | warning |
| `sos` | `sos` | critical |
| `fall` | `fall` | critical |
| `enter_restricted_zone` | `enter_restricted_zone` | critical |
| `exit_safety_zone` | `exit_safety_zone` | critical |
| `area_in` | `area_in` | info |
| `geo_fence` | `geo_fence` | warning |
| `watch_off` | `watch_off` | warning |
| `helmet_off` | `helmet_off` | warning |
| `clock_in` | `clock_in` | info |
| `health_abnormal` | `health_abnormal` | critical |

→ Đảm bảo SP push alerts với đúng `alertType` values.

### 5.4. Implement Groups Feature

**New tables required**:
- `smart_monitoring_device_groups`
- `smart_monitoring_device_group_devices`

**New APIs required**:
- 5 group management endpoints (CRUD + list)
- Update device APIs để support `group_ids` filter

---

## Phần 6: Transform Logic - CMP to ECMP Response

```typescript
async function transformToISmartWatch(device: SmartMonitoringDevice): Promise<ISmartWatch> {
  // 1. Get latest measurements
  const measurements = await getLatestMeasurements(device.deviceSn);

  // 2. Get recent alerts (last 10 minutes)
  const recentAlerts = await getRecentAlerts(device.deviceSn, 10);

  // 3. Parse location
  const locationMeasurement = measurements.find(m => m.measurementType === 'location');
  const location = locationMeasurement ? JSON.parse(locationMeasurement.value) : {};

  // 4. Transform to ISmartWatch
  return {
    // Basic info
    id: device.deviceSn,
    sn: device.deviceSn,
    company_code: device.siteId,
    name: device.deviceName,
    description: device.description || '',
    type: device.type || 'smart_watch',
    color: device.color || 'blue',
    mode: device.mode || '',

    // Timestamps
    timestamp: device.pushTime.toISOString(),
    created_at: device.createdAt.toISOString(),
    updated_at: device.updatedAt.toISOString(),

    // Health metrics
    heart_rate: parseFloat(findMeasurement(measurements, 'heartRate')?.value || '0'),
    temperature: parseFloat(findMeasurement(measurements, 'temperature')?.value || '0'),
    blood_oxygen: parseFloat(findMeasurement(measurements, 'bloodOxygen')?.value || '0'),
    blood_pressure_systolic: parseFloat(findMeasurement(measurements, 'systolic')?.value || '0'),
    blood_pressure_diastolic: parseFloat(findMeasurement(measurements, 'diastolic')?.value || '0'),
    step_count: parseInt(findMeasurement(measurements, 'stepCount')?.value || '0'),
    calorie: parseFloat(findMeasurement(measurements, 'calorie')?.value || '0'),
    distance_travel: parseFloat(findMeasurement(measurements, 'distanceTravel')?.value || '0'),
    fatigue: parseFloat(findMeasurement(measurements, 'fatigue')?.value || '0'),
    on_body: parseInt(findMeasurement(measurements, 'onBody')?.value || '0'),

    // Location
    longitude: location.longitude || 0,
    latitude: location.latitude || 0,
    location_id: device.location_id,
    location_timeout: device.location_timeout,
    location_timeout_unit: device.location_timeout_unit,

    // Device status
    battery: parseFloat(findMeasurement(measurements, 'battery')?.value || '0'),
    rssi: findMeasurement(measurements, 'signalStrength')?.value || '',
    isConnected: findMeasurement(measurements, 'onlineStatus')?.value === 'true',

    // Event/Status
    event: device.latest_event || recentAlerts[0]?.alertType || '',
    status: device.computed_status || computeStatus(device, measurements, recentAlerts),
    action: recentAlerts[0]?.metadata || null,

    // Boolean alerts
    standstill: !!findMeasurement(measurements, 'standstill')?.value,
    sos: recentAlerts.some(a => a.alertType === 'sos'),
    fall: recentAlerts.some(a => a.alertType === 'fall'),
    health_abnormal: recentAlerts.some(a => a.alertType === 'health_abnormal'),
    watch_off: recentAlerts.some(a => a.alertType === 'watch_off'),
    helmet_off: recentAlerts.some(a => a.alertType === 'helmet_off'),
    clock_in: !!findMeasurement(measurements, 'clock_in')?.value,
    area_in: recentAlerts.some(a => a.alertType === 'area_in'),
    geo_fence: recentAlerts.some(a => a.alertType === 'geo_fence'),

    // Timeouts
    health_event_timeout: device.health_event_timeout,

    // Groups (if implemented)
    groups: await getDeviceGroups(device.deviceSn),
  };
}
```

---

## Phần 7: Priority Matrix

| Feature | Complexity | Impact | Priority | Notes |
|---------|-----------|--------|----------|-------|
| Basic device info | Low | High | **P0** | Chỉ cần rename fields |
| Health metrics | Medium | High | **P0** | Query + parse measurements |
| Location (GPS) | Medium | High | **P0** | Parse location measurement |
| Boolean alerts | Medium | High | **P0** | Query recent alerts |
| Event & status | Medium | High | **P0** | Compute from alerts |
| Display config (color, type) | Low | High | **P1** | Add columns/metadata |
| Location timeout settings | Low | Medium | **P1** | Add columns/metadata |
| Safety zones | Medium | Medium | **P1** | Add columns (JSON) |
| Groups | High | Medium | **P2** | New tables + APIs |
| Messages | High | Low | **P3** | New tables + APIs (nếu UI dùng) |
| Settings | Low | Low | **P3** | Reuse notification settings |

---

## Next Step

🔄 Implementation plan với detailed SQL migrations + API specs
