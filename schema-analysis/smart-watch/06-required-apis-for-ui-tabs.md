# Required APIs for ECMP UI Smart Watch Tabs

**Context**: ECMP UI có 3 tabs chính cần render:
1. **Events Tab** - SmartWatchEvents component
2. **Smart Watch Tab** - SmartWatchTable component
3. **Analytics Tab** - SmartWatchAnalytics component

Đây là phân tích chi tiết APIs nào đang được gọi cho mỗi tab.

---

## Tab 1: Events (SmartWatchEvents)

### APIs được gọi:

#### 1.1. GET `/api/smart-watch/charts/alert-events` ⭐ **P0**
**File**: `store.ts:225-254` (`getSmartWatchEventsList`)

**Query params**:
```typescript
{
  from: Date,
  to: Date,
  event_types?: string,        // filter by event types
  text_search?: string,         // search by device name
  company_code: string
}
```

**Response**: `ISmartWatchEvent[]`
```typescript
interface ISmartWatchEvent {
  id: string
  sn: string                    // device serial number
  name: string                  // device name
  event: string                 // event type (sos, fall, high_heart_rate, etc.)
  timestamp: string             // alert timestamp
  latitude: number
  longitude: number
  heart_rate?: number           // sensor values at alert time
  temperature?: number
  battery?: number
  // ... other sensor values
}
```

**Usage**: Hiển thị bảng danh sách alert events với filters

---

#### 1.2. GET `/api/smart-watch/charts/alert-event-stats` ⭐ **P0**
**File**: `store.ts:491-515` (`getSmartWatchEventsChart`)

**Query params**:
```typescript
{
  from: Date,
  to: Date,
  company_code: string,
  timezone: string              // e.g., "Asia/Hong_Kong"
}
```

**Response**: `ISmartWatchEventChartItem[]`
```typescript
interface ISmartWatchEventChartItem {
  timestamp: string             // time bucket (hourly/daily)
  event_type: string            // event type
  count: number                 // number of events
}
```

**Usage**: Render bar chart thống kê events theo thời gian

---

#### 1.3. GET `/api/smart-watch/:id` **P1** (cho detail modal)
**File**: `store.ts:111-123` (`getSmartWatchById`)

**Query params**:
```typescript
{
  company_code: string
}
```

**Response**: `ISmartWatch` (full device info)

**Usage**: Khi click vào 1 event → mở detail modal của device

---

### Tổng kết Tab Events:
- **3 APIs** (2 P0, 1 P1)
- **Data source CMP**:
  - `smart_monitoring_device_alerts` table (cho alert events)
  - `smart_monitoring_devices` table (cho device info)
- **Aggregation cần**: Group by time bucket cho stats

---

## Tab 2: Smart Watch (SmartWatchTable)

### APIs được gọi:

#### 2.1. GET `/api/smart-watch` ⭐ **P0**
**File**: `store.ts:86-109` (`getSmartWatchesList`)

**Query params**:
```typescript
{
  company_code: string,
  group_ids?: string,           // filter by groups (comma-separated)
  text_search?: string,         // search by name/sn
  location_id?: string          // filter by location
}
```

**Response**: `ISmartWatch[]`
```typescript
interface ISmartWatch {
  // Basic info
  id: string                    // = sn
  sn: string
  company_code: string
  name: string
  description: string
  type: string
  color: string

  // Status & event
  status: 'ACTIVE' | 'IDLE' | 'INACTIVE'
  event: string                 // latest event type
  timestamp: string             // latest event timestamp

  // Health metrics (latest values)
  heart_rate: number
  temperature: number
  blood_oxygen: number
  blood_pressure_systolic: number
  blood_pressure_diastolic: number
  step_count: number
  calorie: number
  distance_travel: number
  fatigue: number
  on_body: number               // 0 or 1

  // Device status
  battery: number
  rssi: string                  // signal strength
  isConnected: boolean

  // Location
  longitude: number
  latitude: number
  location_id?: string

  // Boolean alerts
  sos: boolean
  fall: boolean
  standstill: boolean
  health_abnormal: boolean
  watch_off: boolean
  helmet_off: boolean
  clock_in: boolean
  area_in: boolean
  geo_fence: boolean

  // Groups
  groups: ISmartWatchGroup[]

  // Timestamps
  created_at: string
  updated_at: string
}
```

**Usage**: Hiển thị bảng danh sách devices với filter & search

---

#### 2.2. GET `/api/smart-watch/:id` ⭐ **P0** (reuse)
**Usage**: Mở detail modal khi click device

---

#### 2.3. PATCH `/api/smart-watch/:id` **P1**
**File**: `store.ts:125-151` (`updateSmartWatch`)

**Body**: `Partial<ISmartWatch>`

**Usage**: Fake event (simulate alert for testing)

---

#### 2.4. GET `/api/smart-watch/config/:id` **P1**
**File**: `store.ts:153-168` (`getSmartWatchConfigsById`)

**Response**: `ISmartWatchConfigs` (health thresholds, zone settings)

**Usage**: Settings tab trong detail modal

---

#### 2.5. PUT `/api/smart-watch/config/:id` **P1**
**File**: `store.ts:170-193` (`updateSmartWatchConfigsById`)

**Body**: `Partial<ISmartWatchConfigs>`

**Usage**: Update device config (health thresholds, zones)

---

#### 2.6. GET `/api/smart-watch/charts/device-monitoring` ⭐ **P0**
**File**: `store.ts:195-223` (`getSmartWatchMonitoringCharts`)

**Query params**:
```typescript
{
  id: string,                   // device id
  from: Date,
  to: Date,
  minutes?: number              // sampling interval (default 1)
}
```

**Response**: `ISmartWatchMonitoringCharts`
```typescript
interface ISmartWatchMonitoringCharts {
  heart_rate: Array<{ timestamp: string, value: number }>
  temperature: Array<{ timestamp: string, value: number }>
  blood_oxygen: Array<{ timestamp: string, value: number }>
  blood_pressure_systolic: Array<{ timestamp: string, value: number }>
  blood_pressure_diastolic: Array<{ timestamp: string, value: number }>
  step_count: Array<{ timestamp: string, value: number }>
  battery: Array<{ timestamp: string, value: number }>
  location: Array<{ timestamp: string, latitude: number, longitude: number }>
  // ... other metrics
}
```

**Usage**: Render charts trong detail modal (Health tab)

---

#### 2.7. GET `/api/smart-watch/smart-watch-groups` **P2**
**File**: `store.ts:619-634` (`getSmartWatchGroupsList`)

**Query params**:
```typescript
{
  company_code: string
}
```

**Response**: `ISmartWatchGroup[]`
```typescript
interface ISmartWatchGroup {
  id: string
  company_code: string
  name: string
  is_deleted: boolean
  created_at: string
  updated_at: string
}
```

**Usage**: Dropdown filter groups, assign devices to groups

---

#### 2.8. GET `/api/smart-watch-location` **P2**
**File**: `store.ts:741-751` (`getSmartWatchLocations`)

**Response**: `LocationSw[]`

**Usage**: Dropdown filter by location

---

#### 2.9. POST `/api/smart-watch/devices` **P2**
**File**: `store.ts:536-563` (`createSmartWatch`)

**Body**:
```typescript
{
  id: string,                   // serial number
  name: string,
  groups: string[],             // group IDs
  description?: string
}
```

**Usage**: Create new device modal

---

#### 2.10. DELETE `/api/smart-watch/devices/:id` **P2**
**File**: `store.ts:596-617` (`deleteSmartWatch`)

**Usage**: Delete device

---

### Tổng kết Tab Smart Watch:
- **10 APIs** (3 P0, 3 P1, 4 P2)
- **Core features**: Device list, detail modal, monitoring charts, groups, locations

---

## Tab 3: Analytics (SmartWatchAnalytics)

Analytics tab gồm nhiều sub-components, mỗi component gọi APIs riêng:

### 3.1. Critical Incident (SOS & Fall)

#### GET `/api/smart-watch/charts/alert-events` ⭐ **P0** (reuse)
**Filters**:
- `event_types=sos,fall`
- `from`, `to` (24h hoặc 7d)

**Usage**:
- SOSFallCard - hiển thị số lượng SOS & Fall events
- LocationCard - hiển thị map với SOS/Fall locations

---

### 3.2. Activity Tracking

#### GET `/api/smart-watch/charts/alert-events` ⭐ **P0** (reuse)
**Filters**:
- `event_types=standstill,clock_in`

**Usage**:
- ActivityTracking - chart activities theo thời gian
- TopActivities - top devices có nhiều activities nhất
- StandstillEvents - bảng standstill events

---

### 3.3. Heat Stress Monitoring

#### GET `/api/smart-watch/charts/alert-events` ⭐ **P0** (reuse)
**Filters**:
- `event_types=high_temperature,low_temperature,health_abnormal`

**Usage**: BodyTemperatureEvents - chart temperature events

---

### 3.4. Restricted & Work Zone

#### GET `/api/smart-watch/charts/alert-events` ⭐ **P0** (reuse)
**Filters**:
- `event_types=enter_restricted_zone,exit_safety_zone`

**Usage**:
- UnauthorizedAccessRestrictedZone - restricted zone violations
- UnauthorizedExitWorkZone - work zone exits

---

### 3.5. Alert Statistics (nếu có telegram notification)

#### GET `/api/smart-watch/charts/alert-event-stats` ⭐ **P0** (reuse)

**Usage**: SmartWatchAlertStatistic - overview statistics

---

### Tổng kết Tab Analytics:
- **2 unique APIs** (reuse từ Tab Events)
  - `GET /api/smart-watch/charts/alert-events` (với different filters)
  - `GET /api/smart-watch/charts/alert-event-stats`
- **Tất cả components đều query alerts với event_types filters khác nhau**

---

## Summary: Tổng Hợp APIs Cần Implement

### P0 - Must Have (MVP cho 3 tabs hoạt động cơ bản)

| # | API Endpoint | Method | Tab sử dụng | Data Source CMP |
|---|-------------|--------|------------|----------------|
| 1 | `/api/smart-watch` | GET | Smart Watch | `smart_monitoring_devices` + `device_latest_measurements` |
| 2 | `/api/smart-watch/:id` | GET | All tabs | `smart_monitoring_devices` + `device_latest_measurements` |
| 3 | `/api/smart-watch/charts/alert-events` | GET | Events, Analytics | `smart_monitoring_device_alerts` |
| 4 | `/api/smart-watch/charts/alert-event-stats` | GET | Events, Analytics | `smart_monitoring_device_alerts` (aggregation) |
| 5 | `/api/smart-watch/charts/device-monitoring` | GET | Smart Watch | `smart_monitoring_device_measurements` |

**Total: 5 APIs P0**

---

### P1 - Should Have (Enhance functionality)

| # | API Endpoint | Method | Tab sử dụng | Data Source CMP |
|---|-------------|--------|------------|----------------|
| 6 | `/api/smart-watch/config/:id` | GET | Smart Watch | Add `smart_monitoring_device_configs` table hoặc metadata |
| 7 | `/api/smart-watch/config/:id` | PUT | Smart Watch | Update configs |
| 8 | `/api/smart-watch/:id` | PATCH | Smart Watch | Fake event (testing) |
| 9 | `/api/smart-watch/companies/settings` | GET | Events | Alert channel settings |
| 10 | `/api/smart-watch/companies/settings` | PUT/POST | Events | Update alert settings |

**Total: 5 APIs P1**

---

### P2 - Nice to Have (Full feature parity)

| # | API Endpoint | Method | Tab sử dụng | Data Source CMP |
|---|-------------|--------|------------|----------------|
| 11 | `/api/smart-watch/smart-watch-groups` | GET | Smart Watch | `smart_monitoring_device_groups` |
| 12 | `/api/smart-watch/smart-watch-groups` | POST | Smart Watch | Create group |
| 13 | `/api/smart-watch/smart-watch-groups/:id` | PUT | Smart Watch | Update group |
| 14 | `/api/smart-watch/smart-watch-groups/:id` | DELETE | Smart Watch | Delete group |
| 15 | `/api/smart-watch-location` | GET | Smart Watch | Locations (có thể reuse từ CMP sites) |
| 16 | `/api/smart-watch/devices` | POST | Smart Watch | Create device |
| 17 | `/api/smart-watch/devices/:id` | DELETE | Smart Watch | Delete device |
| 18 | `/api/smart-watch/devices/check-device/:id` | POST | Smart Watch | Check serial number |
| 19 | `/api/smart-watch/devices/bulk` | POST | Smart Watch | Bulk create devices |

**Total: 9 APIs P2**

---

### P3 - Optional (nếu UI cần)

| # | API Endpoint | Method | Tab sử dụng | Data Source CMP |
|---|-------------|--------|------------|----------------|
| 20 | `/api/smart-watch-message` | GET | Events | Messages feature |
| 21 | `/api/smart-watch-message/send-message` | POST | Events | Send message |
| 22 | `/api/weather-warning-alerts` | GET | Events | Weather warnings |
| 23 | `/api/weather-warning-settings` | GET/POST/PUT/DELETE | Events | Weather settings |

**Total: 4+ APIs P3**

---

## Chi Tiết Transform Logic cho P0 APIs

### 1. `GET /api/smart-watch` - Device List

**CMP Query**:
```sql
SELECT
  d.*,
  -- Latest measurements từ device_latest_measurements
  GROUP_CONCAT(m.measurementType, ':', m.value) as measurements,
  -- Recent alerts (last 10 minutes)
  (SELECT GROUP_CONCAT(alertType)
   FROM smart_monitoring_device_alerts
   WHERE deviceSn = d.deviceSn
   AND timestamp > NOW() - INTERVAL 10 MINUTE) as recent_alerts
FROM smart_monitoring_devices d
LEFT JOIN device_latest_measurements m ON d.deviceSn = m.deviceSn
WHERE d.siteId = :company_code
GROUP BY d.deviceSn
```

**Transform**:
```typescript
function transformToISmartWatch(device, measurements, recentAlerts): ISmartWatch {
  // Parse measurements
  const heartRate = findMeasurement(measurements, 'heartRate')
  const temperature = findMeasurement(measurements, 'temperature')
  const location = JSON.parse(findMeasurement(measurements, 'location') || '{}')

  // Compute status
  const status = computeStatus(device, measurements, recentAlerts)

  // Boolean alerts
  const sos = recentAlerts.includes('sos')
  const fall = recentAlerts.includes('fall')

  return {
    id: device.deviceSn,
    sn: device.deviceSn,
    company_code: device.siteId,
    name: device.deviceName,
    description: device.description,
    color: device.color,
    type: device.type,

    status,
    event: device.latest_event,
    timestamp: device.pushTime,

    heart_rate: parseFloat(heartRate?.value || 0),
    temperature: parseFloat(temperature?.value || 0),
    // ... parse all health metrics

    longitude: location.longitude || 0,
    latitude: location.latitude || 0,

    battery: parseFloat(findMeasurement(measurements, 'battery')?.value || 0),
    isConnected: findMeasurement(measurements, 'onlineStatus')?.value === 'true',

    sos,
    fall,
    standstill: findMeasurement(measurements, 'standstill')?.value === '1',
    // ... all boolean alerts

    groups: await getDeviceGroups(device.deviceSn), // if P2

    created_at: device.createdAt,
    updated_at: device.updatedAt,
  }
}
```

---

### 2. `GET /api/smart-watch/charts/alert-events` - Alert Events List

**CMP Query**:
```sql
SELECT
  a.id,
  a.deviceSn as sn,
  d.deviceName as name,
  a.alertType as event,
  a.timestamp,
  a.metadata
FROM smart_monitoring_device_alerts a
LEFT JOIN smart_monitoring_devices d ON a.deviceSn = d.deviceSn
WHERE a.siteId = :company_code
  AND a.timestamp BETWEEN :from AND :to
  AND (:event_types IS NULL OR a.alertType IN (:event_types))
  AND (:text_search IS NULL OR d.deviceName LIKE :text_search)
ORDER BY a.timestamp DESC
```

**Transform**:
```typescript
function transformToISmartWatchEvent(alert, device): ISmartWatchEvent {
  // Parse metadata (có thể chứa sensor values at alert time)
  const metadata = JSON.parse(alert.metadata || '{}')

  return {
    id: alert.id,
    sn: alert.deviceSn,
    name: device.deviceName,
    event: alert.alertType,
    timestamp: alert.timestamp,
    latitude: metadata.latitude || 0,
    longitude: metadata.longitude || 0,
    heart_rate: metadata.heart_rate,
    temperature: metadata.temperature,
    battery: metadata.battery,
    // ... other sensor values from metadata
  }
}
```

---

### 3. `GET /api/smart-watch/charts/alert-event-stats` - Aggregated Stats

**CMP Query** (24h - hourly buckets):
```sql
SELECT
  DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00') as timestamp,
  alertType as event_type,
  COUNT(*) as count
FROM smart_monitoring_device_alerts
WHERE siteId = :company_code
  AND timestamp BETWEEN :from AND :to
GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00'), alertType
ORDER BY timestamp
```

**CMP Query** (7d - daily buckets):
```sql
SELECT
  DATE_FORMAT(timestamp, '%Y-%m-%d') as timestamp,
  alertType as event_type,
  COUNT(*) as count
FROM smart_monitoring_device_alerts
WHERE siteId = :company_code
  AND timestamp BETWEEN :from AND :to
GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d'), alertType
ORDER BY timestamp
```

---

### 4. `GET /api/smart-watch/charts/device-monitoring` - Time-Series Charts

**CMP Query**:
```sql
SELECT
  observedAt as timestamp,
  measurementType,
  value
FROM smart_monitoring_device_measurements
WHERE deviceSn = :id
  AND observedAt BETWEEN :from AND :to
  AND measurementType IN (
    'heartRate', 'temperature', 'bloodOxygen',
    'systolic', 'diastolic', 'stepCount',
    'battery', 'location'
  )
ORDER BY observedAt
```

**Transform**:
```typescript
function transformToMonitoringCharts(measurements): ISmartWatchMonitoringCharts {
  const charts = {
    heart_rate: [],
    temperature: [],
    blood_oxygen: [],
    blood_pressure_systolic: [],
    blood_pressure_diastolic: [],
    step_count: [],
    battery: [],
    location: [],
  }

  measurements.forEach(m => {
    const timestamp = m.observedAt

    switch (m.measurementType) {
      case 'heartRate':
        charts.heart_rate.push({ timestamp, value: parseFloat(m.value) })
        break
      case 'temperature':
        charts.temperature.push({ timestamp, value: parseFloat(m.value) })
        break
      case 'location':
        const loc = JSON.parse(m.value)
        charts.location.push({ timestamp, latitude: loc.latitude, longitude: loc.longitude })
        break
      // ... other types
    }
  })

  return charts
}
```

---

## Performance Considerations

### Indexes Required (Critical for P0 APIs)

```sql
-- For device list query
CREATE INDEX idx_devices_site ON smart_monitoring_devices(siteId, deviceSn);

-- For alert events query (most critical!)
CREATE INDEX idx_alerts_query ON smart_monitoring_device_alerts(siteId, timestamp, alertType);
CREATE INDEX idx_alerts_device ON smart_monitoring_device_alerts(deviceSn, timestamp);

-- For measurements query
CREATE INDEX idx_measurements_device_time ON smart_monitoring_device_measurements(deviceSn, observedAt, measurementType);

-- For latest measurements cache
CREATE INDEX idx_latest_measurements ON device_latest_measurements(deviceSn, measurementType);
```

### Query Optimization

1. **N+1 Query Prevention**:
   - Device list: Use JOIN với latest measurements thay vì query riêng cho mỗi device
   - Use `device_latest_measurements` cache table

2. **Pagination**:
   - Alert events list: Add LIMIT & OFFSET
   - Device list: Add LIMIT & OFFSET

3. **Caching**:
   - Device list: Cache 30s (vì realtime)
   - Alert stats: Cache 5 minutes
   - Monitoring charts: No cache (user-specific timerange)

---

## Migration Path

### Phase 1: P0 APIs Only (MVP - 3-4 days)
1. Add 13 columns to `smart_monitoring_devices` (from gap analysis)
2. Implement 5 P0 APIs
3. Test với ECMP UI pointing to CMP
4. **3 tabs có thể render cơ bản** ✅

### Phase 2: P1 APIs (Enhanced - 2 days)
5. Add config table/metadata
6. Implement 5 P1 APIs
7. **Detail modal fully functional** ✅

### Phase 3: P2 APIs (Full Feature - 3 days)
8. Add groups tables
9. Implement 9 P2 APIs
10. **Full feature parity** ✅

### Phase 4: P3 APIs (Optional - on demand)
11. Messages, weather warnings (nếu UI team cần)

---

## Decision: Recommend Start với P0 Only

**Why?**
- **5 APIs** cover tất cả 3 tabs (Events, Smart Watch, Analytics)
- UI có thể test & verify integration ngay
- Groups, Messages, Weather Warnings có thể add sau (không block UI)

**What's missing in P0?**
- ❌ Groups filter (workaround: show all devices)
- ❌ Location filter (workaround: show all devices)
- ❌ Create/Delete devices (workaround: SP push qua Open API)
- ❌ Config settings (workaround: hardcode thresholds)

**But UI can still**:
- ✅ Xem danh sách devices
- ✅ Xem alert events
- ✅ Xem analytics charts
- ✅ Xem device detail
- ✅ Xem monitoring charts

---

**Generated**: 2026-03-30
**Status**: ✅ Ready for Implementation
**Recommendation**: Start với P0 (5 APIs), verify UI hoạt động, sau đó add P1/P2 incrementally
