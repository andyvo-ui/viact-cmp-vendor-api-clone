# Schema Analysis: ECMP Smart Watch Tables

## Context

Smart Watch là một trong những device types của ECMP Hardware Integration service. ECMP UI (viact-app) hiện đang call API từ `viact-hardware-integration` service.

**Mục tiêu**: Migrate ECMP UI sang call CMP service thay vì ECMP service, giữ nguyên UI code và API contracts.

---

## ECMP Tables Overview

**Database Architecture**:
- **MySQL (viact-hardware-integration)**: Device info, groups, settings, messages
- **ClickHouse**: Events và alerts (time-series data)

---

## MySQL Tables (viact-hardware-integration)

### Bảng 1: `smart_watches`

**Database**: MySQL (viact-hardware-integration)

Bảng chính lưu thông tin smart watch devices và health monitoring data.

| Column | Type | Ghi chú |
|--------|------|---------|
| id | UUID (PK) | Smart watch ID (serial number) |
| company_code | STRING | Company identifier |
| timestamp | DATE | Latest event timestamp |
| name | STRING | Device name |
| description | STRING | Device description |
| event | STRING | Latest event type |
| longitude | DOUBLE | GPS longitude |
| latitude | DOUBLE | GPS latitude |
| location_time | DATE | Location timestamp |
| mode | STRING | Device mode |
| rssi | DOUBLE | Signal strength |
| battery | DOUBLE | Battery percentage |
| heart_rate | DOUBLE | Heart rate (BPM) |
| heart_rate_time | DATE | Heart rate timestamp |
| temperature | DOUBLE | Body temperature |
| temperature_time | DATE | Temperature timestamp |
| on_body | BOOLEAN | On-body detection |
| on_body_time | DATE | On-body detection timestamp |
| blood_oxygen | DOUBLE | Blood oxygen level (SpO2) |
| blood_oxygen_time | DATE | Blood oxygen timestamp |
| blood_pressure_systolic | DOUBLE | Systolic blood pressure |
| blood_pressure_systolic_time | DATE | Systolic BP timestamp |
| blood_pressure_diastolic | DOUBLE | Diastolic blood pressure |
| blood_pressure_diastolic_time | DATE | Diastolic BP timestamp |
| step_count | DOUBLE | Step count |
| calorie | DOUBLE | Calories burned |
| distance_travel | DOUBLE | Distance traveled |
| fatigue | DOUBLE | Fatigue level |
| standstill | BOOLEAN | Standstill detection |
| standstill_time | DATE | Standstill timestamp |
| sos | BOOLEAN | SOS alert |
| sos_time | DATE | SOS timestamp |
| fall | BOOLEAN | Fall detection |
| fall_time | DATE | Fall detection timestamp |
| in_boundary | TEXT (JSON) | Boundary check status |
| restricted_zones | TEXT (JSON) | Restricted zone data |
| safety_zones | TEXT (JSON) | Safety zone data |
| color | STRING | UI display color |
| location_id | STRING (FK) | Reference to `smart_watch_locations` |
| location_timeout | INTEGER | Location timeout value |
| location_timeout_unit | STRING | Timeout unit (minutes/hours) |
| health_event_timeout | INTEGER | Health event timeout (minutes) |
| watch_off | BOOLEAN | Watch removed alert |
| helmet_off | BOOLEAN | Helmet removed alert |
| clock_in | BOOLEAN | Clock-in status |
| health_abnormal | BOOLEAN | Health abnormal alert |
| area_in | BOOLEAN | Area entry alert |
| geo_fence | BOOLEAN | Geo-fence alert |
| created_at | DATE | Created timestamp |
| updated_at | DATE | Updated timestamp |

**Tổng: 48 columns**

---

### Bảng 2: `smart_watch_locations`

**Database**: MySQL (viact-hardware-integration)

Quản lý location/site cho smart watches.

| Column | Type | Ghi chú |
|--------|------|---------|
| id | STRING (PK) | Location ID |
| company_code | STRING | Company identifier |
| limit | NUMBER | Device limit |
| description | STRING | Location description |
| name | STRING | Location name |
| created_at | DATE | Created timestamp |
| updated_at | DATE | Updated timestamp |

**Tổng: 7 columns**

---

### Bảng 3: `smart_watch_groups`

**Database**: MySQL (viact-hardware-integration)

Nhóm smart watches để quản lý và filter.

| Column | Type | Ghi chú |
|--------|------|---------|
| id | UUID (PK) | Group ID |
| company_code | STRING | Company identifier |
| name | STRING | Group name |
| is_deleted | BOOLEAN | Soft delete flag |
| created_at | DATE | Created timestamp |
| updated_at | DATE | Updated timestamp |

**Tổng: 6 columns**

---

### Bảng 4: `smart_watch_group_watches`

**Database**: MySQL (viact-hardware-integration)

Many-to-many mapping giữa smart watches và groups.

| Column | Type | Ghi chú |
|--------|------|---------|
| smart_watch_id | UUID (FK) | Reference to `smart_watches.id` |
| smart_watch_group_id | UUID (FK) | Reference to `smart_watch_groups.id` |
| created_at | DATE | Created timestamp |
| updated_at | DATE | Updated timestamp |

**Tổng: 4 columns**

---

### Bảng 5: `smart_watch_settings`

**Database**: MySQL (viact-hardware-integration)

Alert settings per company.

| Column | Type | Ghi chú |
|--------|------|---------|
| id | UUID (PK) | Settings ID |
| company_code | STRING | Company identifier |
| alert_email | BOOLEAN | Enable email alerts |
| alert_telegram | BOOLEAN | Enable Telegram alerts |
| emails | TEXT (JSON array) | Email list |
| telegram_channel | STRING | Telegram channel |
| created_at | DATE | Created timestamp |
| updated_at | DATE | Updated timestamp |

**Tổng: 8 columns**

---

### Bảng 6: `smart_watch_messages`

**Database**: MySQL (viact-hardware-integration)

Messages sent to smart watches.

| Column | Type | Ghi chú |
|--------|------|---------|
| id | UUID (PK) | Message ID |
| company_code | STRING | Company identifier |
| message | STRING | Message text |
| created_at | DATE | Created timestamp |
| updated_at | DATE | Updated timestamp |

**Tổng: 5 columns**

**Relations**: Many-to-many với `smart_watch_groups` và `smart_watches` qua junction tables.

---

## ClickHouse Tables (Time-Series Data)

### Bảng 7: `smart_watch_events`

**Database**: ClickHouse

Lưu real-time events từ smart watch devices (raw sensor data).

**Table**: `smart_watch_events` (constant: `SmartWatchTables.events`)

**Columns** (typical structure):
- `id` (String) - Event ID
- `sn` (String) - Smart watch serial number
- `company_code` (String) - Company identifier
- `timestamp` (DateTime) - Event timestamp
- `heart_rate` (Float64) - Heart rate value
- `temperature` (Float64) - Temperature value
- `battery` (Float64) - Battery percentage
- `longitude` (Float64) - GPS longitude
- `latitude` (Float64) - GPS latitude
- `rssi` (Float64) - Signal strength
- `mode` (String) - Device mode
- `blood_oxygen` (Float64) - SpO2 value
- `blood_pressure_systolic` (Float64) - Systolic BP
- `blood_pressure_diastolic` (Float64) - Diastolic BP
- `step_count` (UInt32) - Step count
- `calorie` (Float64) - Calories
- `distance_travel` (Float64) - Distance
- `fatigue` (Float64) - Fatigue level
- `on_body` (UInt8) - On-body detection (0/1)
- `standstill` (UInt8) - Standstill status (0/1)
- ... (other sensor data)

**Purpose**:
- Real-time monitoring data
- Device status tracking
- Historical sensor readings
- Location tracking

**APIs using this table**:
- `GET /api/smart-watch/charts/device-monitoring` — Query aggregated sensor data over time

---

### Bảng 8: `smart_watch_alert_events`

**Database**: ClickHouse

Lưu alert events khi sensors trigger thresholds hoặc safety events.

**Table**: `smart_watch_alert_events` (constant: `SmartWatchTables.alert_events`)

**Columns**:
- `id` (String) - Alert event ID (PK)
- `event_id` (String) - Reference to `smart_watch_events.id`
- `sn` (String) - Smart watch serial number
- `company_code` (String) - Company identifier
- `timestamp` (DateTime) - Alert timestamp
- `trigger_time` (DateTime) - When alert was triggered
- `event_types` (Array(String)) - Array of event types that triggered
  - Possible values: `high_heart_rate`, `low_heart_rate`, `high_temperature`, `low_temperature`, `low_battery`, `standstill`, `sos`, `fall`, `watch_off`, `helmet_off`, `clock_in`, `health_abnormal`, `area_in`, `geo_fence`, `enter_restricted_zone`, `exit_safety_zone`
- `latitude` (Float64) - GPS latitude at alert time
- `longitude` (Float64) - GPS longitude at alert time
- `heart_rate` (Float64) - Heart rate at alert time
- `temperature` (Float64) - Temperature at alert time
- `battery` (Float64) - Battery at alert time
- ... (snapshot of sensor values at alert time)

**Event Types** (từ `const.ts`):
```typescript
export const EVENT_TYPES = {
  high_temperature: 'high_temperature',
  low_temperature: 'low_temperature',
  high_heart_rate: 'high_heart_rate',
  low_heart_rate: 'low_heart_rate',
  low_battery: 'low_battery',
  standstill: 'standstill',
  enter_restricted_zone: 'enter_restricted_zone',
  exit_safety_zone: 'exit_safety_zone',
  sos: 'sos',
  fall: 'fall',
  watch_off: 'watch_off',
  helmet_off: 'helmet_off',
  clock_in: 'clock_in',
  health_abnormal: 'health_abnormal',
  area_in: 'area_in',
  geo_fence: 'geo_fence',
};
```

**Purpose**:
- Alert/event tracking
- Safety monitoring
- Health anomaly detection
- Zone-based alerts

**APIs using this table**:
- `GET /api/smart-watch/charts/alert-events` — List alert events with filters
- `GET /api/smart-watch/charts/alert-event/:id` — Get single alert event
- `GET /api/smart-watch/charts/alert-event-stats` — Alert statistics (aggregations)

**Join with**:
- `smart_watch_events` ON `event_id` — Get full sensor data at alert time
- `smart_watches` (MySQL) ON `sn` — Get device name and details

---

### Bảng 9: `raw_data` (Raw Events)

**Database**: ClickHouse

**Table**: `raw_data` (constant: `RAW_EVENT_TABLE` from `iot-raw-event/constants`)

Lưu raw IoT events từ MQTT queue trước khi process.

**Purpose**:
- Queue for processing
- Raw data backup
- Data pipeline staging

---

### Bảng 10: `processed_events`

**Database**: ClickHouse

**Table**: `processed_events` (constant: `PROCESSED_EVENT_TABLE`)

Events đã được xử lý và validated.

**Purpose**:
- Post-processing storage
- Clean data for analytics

---

## Mapping: ECMP ClickHouse → CMP MySQL

### Events Mapping

| ECMP ClickHouse | CMP MySQL | Notes |
|-----------------|-----------|-------|
| `smart_watch_events` (table) | `smart_monitoring_device_measurements` (table) | Time-series sensor data |
| Event columns: `heart_rate`, `temperature`, etc. | Rows với `measurementType` = `heartRate`, `temperature` | Vertical storage |
| `timestamp` (DateTime) | `observedAt` (DATE) | Observation time |
| `sn` (String) | `deviceSn` (VARCHAR) | Device identifier |

**Transform logic**:
```
ClickHouse Event Row:
{ sn: 'SW001', timestamp: '2024-01-01 10:00', heart_rate: 75, temperature: 36.5 }

→ CMP Measurements (2 rows):
{ deviceSn: 'SW001', observedAt: '2024-01-01 10:00', measurementType: 'heartRate', value: '75' }
{ deviceSn: 'SW001', observedAt: '2024-01-01 10:00', measurementType: 'temperature', value: '36.5' }
```

---

### Alerts Mapping

| ECMP ClickHouse | CMP MySQL | Notes |
|-----------------|-----------|-------|
| `smart_watch_alert_events` (table) | `smart_monitoring_device_alerts` (table) | Alert events |
| `id` (String) | CMP auto-increment ID, store ECMP id in `metadata` | Different PK strategy |
| `event_types` (Array) | `alertType` (VARCHAR) — single type | CMP 1 row = 1 alert type |
| `trigger_time` (DateTime) | `timestamp` (DATE) | Alert timestamp |
| `latitude`, `longitude` | Store in `metadata` JSON | Location at alert time |

**Transform logic**:
```
ClickHouse Alert Row:
{
  id: 'alert-001',
  sn: 'SW001',
  event_types: ['high_heart_rate', 'high_temperature'],
  trigger_time: '2024-01-01 10:00',
  latitude: 22.3,
  longitude: 114.1
}

→ CMP Alerts (2 rows):
{
  deviceSn: 'SW001',
  alertType: 'high_heart_rate',
  timestamp: '2024-01-01 10:00',
  metadata: { ecmp_id: 'alert-001', latitude: 22.3, longitude: 114.1 }
}
{
  deviceSn: 'SW001',
  alertType: 'high_temperature',
  timestamp: '2024-01-01 10:00',
  metadata: { ecmp_id: 'alert-001', latitude: 22.3, longitude: 114.1 }
}
```

**Alert Type Mapping** (1:1):
| ECMP Event Type | CMP Alert Type | Severity |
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

---

## ECMP UI APIs (viact-app → viact-hardware-integration)

### Device Management APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch` | GET | List smart watches | `company_code`, `group_ids`, `text_search`, `location_id` | `ISmartWatch[]` |
| `/api/smart-watch/:id` | GET | Get smart watch by ID | `id` (path) | `ISmartWatch` |
| `/api/smart-watch/:id` | PATCH | Update smart watch (fake event) | `id` (path), `FakeSmartWatchEventDto` | `ISmartWatch` |
| `/api/smart-watch/devices` | POST | Create smart watch | `CreateSmartWatchDto` | `ISmartWatch` |
| `/api/smart-watch/devices/bulk` | POST | Bulk create smart watches | `BulkCreateSmartWatchDto` | `{ done: boolean }` |
| `/api/smart-watch/devices/check-device/:id` | POST | Check serial number | `id` (path) | `{ result: boolean }` |
| `/api/smart-watch/devices/:id` | DELETE | Delete smart watch | `id` (path) | Success |
| `/api/smart-watch/devices/many-devices-detail` | GET | Get many devices detail | `devices[]`, `status`, `battery`, `operator` | `ISmartWatch[]` |

### Configuration APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch/config/:id` | GET | Get device config | `id` (path) | `ISmartWatchConfigs` |
| `/api/smart-watch/config/:id` | PUT | Update device config | `id` (path), `UpdateSmartWatchConfigDto` | Success |

### Monitoring & Charts APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch/charts/device-monitoring` | GET | Get monitoring charts | `id`, `from`, `to`, `minutes` | `ISmartWatchMonitoringCharts` |
| `/api/smart-watch/charts/alert-events` | GET | Get alert events | `from`, `to`, `company_code`, `text_search`, `event_types` | `ISmartWatchEvent[]` |
| `/api/smart-watch/charts/alert-event/:id` | GET | Get alert event by ID | `id` (path) | `ISmartWatchEvent` |
| `/api/smart-watch/charts/alert-event-stats` | GET | Alert event statistics | `from`, `to`, `company_code`, `timezone` | `ISmartWatchEventChartItem[]` |

### Location APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch/location/devices-history` | GET | Location history (all devices) | `company_code`, `from`, `to` | `{ [sn: string]: Location[] }` |
| `/api/smart-watch/location/device-history/:id` | GET | Location history (single device) | `id` (path), `from`, `to` | `Location[]` |
| `/api/smart-watch/location/many-devices-history` | GET | Location history (multiple devices) | `devices[]`, `from`, `to` | `{ [sn: string]: Location[] }` |

### Group Management APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch/smart-watch-groups` | GET | List groups | `company_code` | `ISmartWatchGroup[]` |
| `/api/smart-watch/smart-watch-groups` | POST | Create group | `CreateSmartWatchGroupDto` | `ISmartWatchGroup` |
| `/api/smart-watch/smart-watch-groups/:id` | GET | Get group by ID | `id` (path) | `ISmartWatchGroup` |
| `/api/smart-watch/smart-watch-groups/:id` | PUT | Update group | `id` (path), `UpdateSmartWatchGroupDto` | `ISmartWatchGroup` |
| `/api/smart-watch/smart-watch-groups/:id` | DELETE | Delete group | `id` (path) | Success |

### Settings APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch/companies/settings` | GET | Get alert settings | `company_code` | `ISmartWatchAlertChannel` |
| `/api/smart-watch/companies/settings` | POST | Create alert settings | `CreateSmartWatchSettingDto` | `ISmartWatchAlertChannel` |
| `/api/smart-watch/companies/settings` | PUT | Update alert settings | `UpdateSmartWatchSettingDto` | `ISmartWatchAlertChannel` |

### Alert Recipients APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch/alert-recipients/:smartWatchId` | GET | Get alert recipients | `smartWatchId` (path) | Recipients |
| `/api/smart-watch/alert-recipients` | PUT | Upsert alert recipients | `UpsertAlertRecipientsDto` | Success |
| `/api/smart-watch/alert-recipients/:smartWatchId` | DELETE | Delete alert recipients | `smartWatchId` (path) | Success |
| `/api/smart-watch/alert-recipients/:smartWatchId/by-type` | DELETE | Delete by type | `smartWatchId` (path), `alert_type` (query) | Success |

### Message APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch-message` | GET | Get messages list | `page`, `limit`, `from`, `to` | `ISmartWatchMessageResponse` |
| `/api/smart-watch-message/send-message` | POST | Send message | `ISendSmartWatchMessage` | Success |

### Location Management APIs

| Endpoint | Method | Description | Request Params | Response |
|----------|--------|-------------|----------------|----------|
| `/api/smart-watch-location` | GET | List locations | - | `LocationSw[]` |

---

## ECMP UI Interface (TypeScript)

```typescript
export type ISmartWatch = {
  id: string                     // Serial number
  company_code: string
  timestamp: string
  event: string
  longitude: number
  latitude: number
  location_id?: string
  mode: string
  rssi: string
  battery: number
  heart_rate: number
  temperature: number
  created_at: string
  updated_at: string
  sn: string                     // Duplicate of id
  name: string
  standstill: boolean
  status: SMART_WATCH_STATUSES | SMART_WATCH_STATUS_V2
  type: string
  action: any
  description: string
  blood_oxygen: number
  blood_pressure_diastolic: number
  blood_pressure_systolic: number
  calorie: number
  distance_travel: number
  fatigue: number
  on_body: number
  step_count: number
  isConnected: boolean
  groups: ISmartWatchGroup[]
  location_timeout_unit: string
  location_timeout: number
  health_abnormal?: boolean
  helmet_off?: boolean
  watch_off?: boolean
  clock_in?: boolean
  area_in?: boolean
  geo_fence?: boolean
  fall?: boolean
  sos?: boolean
  health_event_timeout?: number
}
```

---

## Key Findings

### 1. **Rich Health Monitoring Data**
Smart watch có nhiều health metrics:
- Heart rate (+ timestamp)
- Temperature (+ timestamp)
- Blood oxygen (+ timestamp)
- Blood pressure (systolic + diastolic, + timestamps)
- Step count, calorie, distance, fatigue
- On-body detection

### 2. **Safety Features**
- Fall detection
- SOS alert
- Standstill detection
- Geo-fence và zone-based alerts (restricted zones, safety zones)
- Watch-off và helmet-off detection

### 3. **Location Tracking**
- GPS coordinates (longitude, latitude)
- Location history với timestamps
- Location timeout settings

### 4. **Complex Grouping**
- Many-to-many relationship với groups
- Group-based filtering cho devices và messages

### 5. **Event-driven Architecture**
- Event types: high_temperature, low_temperature, high_heart_rate, low_heart_rate, low_battery, standstill, sos, fall, zone-based events, etc.
- Event timestamps độc lập cho từng metric

---

## So sánh với Monitor (AI Monitoring Device)

| Feature | Smart Watch | Monitor (Camera) |
|---------|------------|------------------|
| Primary data | Health metrics + GPS | Video stream |
| Real-time updates | Every few seconds | Continuous stream |
| Location tracking | GPS-based | Fixed camera position |
| Alert types | Health + safety | AI detection events |
| Grouping | Many-to-many groups | Single location |
| Configuration | Health thresholds + zones | AI engines + zones |

---

## Database Architecture Summary

### ECMP (Current)
```
┌─────────────────────────────────────────────────────────┐
│ MySQL (viact-hardware-integration)                      │
│  - smart_watches (device info, latest sensor values)    │
│  - smart_watch_groups                                   │
│  - smart_watch_settings                                 │
│  - smart_watch_messages                                 │
│  - smart_watch_locations                                │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│ ClickHouse (time-series data)                           │
│  - smart_watch_events (sensor readings)                 │
│  - smart_watch_alert_events (alerts)                    │
│  - raw_data (MQTT queue)                                │
│  - processed_events                                     │
└─────────────────────────────────────────────────────────┘
```

**Data Flow**:
1. Smart Watch → MQTT → ClickHouse `raw_data`
2. Process job → ClickHouse `smart_watch_events`
3. Rule engine → ClickHouse `smart_watch_alert_events` (if threshold exceeded)
4. Update MySQL `smart_watches` với latest values
5. UI queries:
   - Device list → MySQL `smart_watches`
   - Charts/monitoring → ClickHouse `smart_watch_events`
   - Alerts → ClickHouse `smart_watch_alert_events` JOIN MySQL

---

### CMP (Target)
```
┌─────────────────────────────────────────────────────────┐
│ MySQL (viact-cmp-vendor-api)                            │
│  - smart_monitoring_devices (device info)               │
│  - smart_monitoring_device_measurements (sensor data)   │
│  - smart_monitoring_device_alerts (alerts)              │
│  - device_latest_measurements (cache)                   │
│  [TO ADD]                                               │
│  - smart_monitoring_device_groups                       │
│  - smart_monitoring_device_settings                     │
└─────────────────────────────────────────────────────────┘
```

**Data Flow**:
1. Solution Provider → CMP Open API → MySQL `smart_monitoring_devices`
2. SP Push measurements → MySQL `smart_monitoring_device_measurements`
3. Update cache → MySQL `device_latest_measurements`
4. Rule engine → MySQL `smart_monitoring_device_alerts`
5. UI queries:
   - Device list → MySQL `smart_monitoring_devices` + `device_latest_measurements`
   - Charts/monitoring → MySQL `smart_monitoring_device_measurements` (aggregate)
   - Alerts → MySQL `smart_monitoring_device_alerts`

**Key Difference**: CMP toàn bộ MySQL (no ClickHouse), data model normalized.

---

## Migration Considerations

### 1. **Data Sync Strategy**
Nếu cần sync real-time data từ ECMP ClickHouse → CMP MySQL:
- Option A: Batch sync job (e.g., every 5 minutes)
- Option B: Stream processing (Kafka/ClickHouse materialized view → MySQL)
- Option C: Dual write (write to cả ECMP + CMP)

### 2. **Performance Impact**
- ECMP: ClickHouse tối ưu cho time-series queries (fast aggregations)
- CMP: MySQL cần indexes tốt + query optimization
- Recommend: Add proper indexes trên `observedAt`, `measurementType`, `deviceSn`

### 3. **Storage Impact**
- ClickHouse: Columnar storage (compressed)
- MySQL: Row storage (larger)
- Estimate: 10x-20x storage increase khi migrate ClickHouse → MySQL

### 4. **Alert Processing**
- ECMP: Alerts in ClickHouse (fast inserts, complex queries)
- CMP: Alerts in MySQL (slower but simpler joins với device info)
- Recommend: Keep alerts trong MySQL nhưng có TTL/cleanup job

---

## Next Steps

1. ✅ Đã phân tích ECMP schema (MySQL + ClickHouse) và APIs
2. ✅ Đã mapping Events/Alerts từ ClickHouse → CMP MySQL
3. 🔄 Tiếp theo: Phân tích CMP `smart_monitoring_devices` schema chi tiết
4. 🔄 So sánh và xác định gap
5. 🔄 Lên kế hoạch migration + performance testing
