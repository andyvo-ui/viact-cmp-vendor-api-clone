# Comprehensive Gap Analysis: ECMP → CMP Migration

**Date**: 2024-03-30
**Objective**: Identify ALL missing tables, columns, measurement types, and alert types needed for full ECMP UI support

---

## Part 1: Database Tables Gap

### ECMP Has 10 Tables:

#### MySQL Tables (6):
1. ✅ **`smart_watches`** → Mapped to CMP `smart_monitoring_devices` + 13 new columns
2. ❌ **`smart_watch_locations`** → **MISSING in CMP**
3. ❌ **`smart_watch_groups`** → **MISSING in CMP**
4. ❌ **`smart_watch_group_watches`** → **MISSING in CMP** (junction table)
5. ❌ **`smart_watch_settings`** → **MISSING in CMP**
6. ❌ **`smart_watch_messages`** → **MISSING in CMP**

#### ClickHouse Tables (4):
7. ✅ **`smart_watch_events`** → Mapped to CMP `smart_monitoring_device_measurements`
8. ✅ **`smart_watch_alert_events`** → Mapped to CMP `smart_monitoring_device_alerts`
9. ✅ **`raw_data`** → N/A (MQTT queue, CMP doesn't need)
10. ✅ **`processed_events`** → N/A (processing stage, CMP doesn't need)

**Result**: Need to create **5 new tables** in CMP.

---

## Part 2: Missing Tables Details

### Table 1: `smart_watch_locations` (ECMP) → `smart_monitoring_device_locations` (CMP)

**Purpose**: Manage locations/sites for smart watch devices

**ECMP Schema**:
```sql
CREATE TABLE smart_watch_locations (
  id VARCHAR(255) PRIMARY KEY,
  company_code VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  limit INTEGER COMMENT 'Device limit per location',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_company_code (company_code)
);
```

**CMP Schema** (proposed):
```sql
CREATE TABLE smart_monitoring_device_locations (
  id VARCHAR(255) PRIMARY KEY,
  siteId VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  deviceLimit INTEGER DEFAULT 0 COMMENT 'Device limit per location',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_site_id (siteId)
);
```

**APIs Required**:
- `GET /api/smart-watch-location` — List locations
- `POST /api/smart-watch-location` — Create location
- `PUT /api/smart-watch-location/:id` — Update location
- `DELETE /api/smart-watch-location/:id` — Delete location

---

### Table 2: `smart_watch_groups` (ECMP) → `smart_monitoring_device_groups` (CMP)

**Purpose**: Group devices for filtering and batch operations

**ECMP Schema**:
```sql
CREATE TABLE smart_watch_groups (
  id VARCHAR(36) PRIMARY KEY,
  company_code VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  is_deleted BOOLEAN DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_company_code (company_code)
);
```

**CMP Schema** (proposed):
```sql
CREATE TABLE smart_monitoring_device_groups (
  id VARCHAR(36) PRIMARY KEY,
  siteId VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  isDeleted BOOLEAN DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_site_id (siteId),
  INDEX idx_is_deleted (isDeleted)
);
```

**APIs Required**:
- `GET /api/smart-watch/smart-watch-groups` — List groups
- `POST /api/smart-watch/smart-watch-groups` — Create group
- `GET /api/smart-watch/smart-watch-groups/:id` — Get group with devices
- `PUT /api/smart-watch/smart-watch-groups/:id` — Update group
- `DELETE /api/smart-watch/smart-watch-groups/:id` — Soft delete group

---

### Table 3: `smart_watch_group_watches` (ECMP) → `smart_monitoring_device_group_devices` (CMP)

**Purpose**: Many-to-many mapping between devices and groups

**ECMP Schema**:
```sql
CREATE TABLE smart_watch_group_watches (
  smart_watch_id VARCHAR(255) NOT NULL,
  smart_watch_group_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (smart_watch_id, smart_watch_group_id),
  FOREIGN KEY (smart_watch_id) REFERENCES smart_watches(id),
  FOREIGN KEY (smart_watch_group_id) REFERENCES smart_watch_groups(id) ON DELETE CASCADE
);
```

**CMP Schema** (proposed):
```sql
CREATE TABLE smart_monitoring_device_group_devices (
  deviceSn VARCHAR(255) NOT NULL,
  groupId VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (deviceSn, groupId),
  FOREIGN KEY (deviceSn) REFERENCES smart_monitoring_devices(deviceSn) ON DELETE CASCADE,
  FOREIGN KEY (groupId) REFERENCES smart_monitoring_device_groups(id) ON DELETE CASCADE,
  INDEX idx_device_sn (deviceSn),
  INDEX idx_group_id (groupId)
);
```

**Note**: This is automatically managed when devices are added/removed from groups via APIs.

---

### Table 4: `smart_watch_settings` (ECMP) → `smart_monitoring_device_settings` (CMP)

**Purpose**: Alert notification settings per company

**ECMP Schema**:
```sql
CREATE TABLE smart_watch_settings (
  id VARCHAR(36) PRIMARY KEY,
  company_code VARCHAR(255) NOT NULL UNIQUE,
  alert_email BOOLEAN DEFAULT 0,
  alert_telegram BOOLEAN DEFAULT 0,
  emails TEXT COMMENT 'JSON array of email addresses',
  telegram_channel VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_company_code (company_code)
);
```

**CMP Schema** (proposed):
```sql
CREATE TABLE smart_monitoring_device_settings (
  id VARCHAR(36) PRIMARY KEY,
  siteId VARCHAR(255) NOT NULL UNIQUE,
  alertEmail BOOLEAN DEFAULT 0,
  alertTelegram BOOLEAN DEFAULT 0,
  alertSms BOOLEAN DEFAULT 0,
  emails TEXT COMMENT 'JSON array of email addresses',
  telegramChannel VARCHAR(255),
  phoneNumbers TEXT COMMENT 'JSON array of phone numbers',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_site_id (siteId)
);
```

**APIs Required**:
- `GET /api/smart-watch/companies/settings` — Get settings by company_code
- `POST /api/smart-watch/companies/settings` — Create settings
- `PUT /api/smart-watch/companies/settings` — Update settings

---

### Table 5: `smart_watch_messages` (ECMP) → `smart_monitoring_device_messages` (CMP)

**Purpose**: Messages sent to smart watch devices

**ECMP Schema**:
```sql
CREATE TABLE smart_watch_messages (
  id VARCHAR(36) PRIMARY KEY,
  company_code VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_company_code (company_code),
  INDEX idx_created_at (created_at)
);

-- Junction tables for message recipients
CREATE TABLE smart_watch_message_groups (
  message_id VARCHAR(36) NOT NULL,
  group_id VARCHAR(36) NOT NULL,
  PRIMARY KEY (message_id, group_id),
  FOREIGN KEY (message_id) REFERENCES smart_watch_messages(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES smart_watch_groups(id) ON DELETE CASCADE
);

CREATE TABLE smart_watch_message_watches (
  message_id VARCHAR(36) NOT NULL,
  smart_watch_id VARCHAR(255) NOT NULL,
  PRIMARY KEY (message_id, smart_watch_id),
  FOREIGN KEY (message_id) REFERENCES smart_watch_messages(id) ON DELETE CASCADE,
  FOREIGN KEY (smart_watch_id) REFERENCES smart_watches(id) ON DELETE CASCADE
);
```

**CMP Schema** (proposed):
```sql
CREATE TABLE smart_monitoring_device_messages (
  id VARCHAR(36) PRIMARY KEY,
  siteId VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, sent, failed',
  sentAt TIMESTAMP NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_site_id (siteId),
  INDEX idx_created_at (createdAt),
  INDEX idx_status (status)
);

-- Junction tables for recipients
CREATE TABLE smart_monitoring_device_message_groups (
  messageId VARCHAR(36) NOT NULL,
  groupId VARCHAR(36) NOT NULL,
  PRIMARY KEY (messageId, groupId),
  FOREIGN KEY (messageId) REFERENCES smart_monitoring_device_messages(id) ON DELETE CASCADE,
  FOREIGN KEY (groupId) REFERENCES smart_monitoring_device_groups(id) ON DELETE CASCADE
);

CREATE TABLE smart_monitoring_device_message_devices (
  messageId VARCHAR(36) NOT NULL,
  deviceSn VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  sentAt TIMESTAMP NULL,
  PRIMARY KEY (messageId, deviceSn),
  FOREIGN KEY (messageId) REFERENCES smart_monitoring_device_messages(id) ON DELETE CASCADE,
  FOREIGN KEY (deviceSn) REFERENCES smart_monitoring_devices(deviceSn) ON DELETE CASCADE
);
```

**APIs Required**:
- `GET /api/smart-watch-message` — List messages (paginated)
- `POST /api/smart-watch-message/send-message` — Send message to devices/groups

---

## Part 3: Measurement Types Gap

### ECMP Measurement Types (from `smart_watch_events` ClickHouse):

**Current CMP has** (from SP push):
- ✅ `heartRate` (BPM)
- ✅ `temperature` (°C)
- ✅ `systolic` (mmHg)
- ✅ `diastolic` (mmHg)
- ✅ `battery` (%)
- ✅ `signalStrength` (RSSI)
- ✅ `location` (JSON: `{latitude, longitude}`)
- ✅ `onlineStatus` (boolean)
- ✅ `bloodOxygen` (%)
- ✅ `stepCount` (count)
- ✅ `calorie` (kcal)
- ✅ `distanceTravel` (m)

**ECMP has but CMP might be missing**:
- ❓ `fatigue` (score) — **Need to verify if SP pushes this**
- ❓ `onBody` (0/1 boolean) — **Need to verify**
- ❓ `standstill` (0/1 boolean) — **Need to verify**
- ❓ `mode` (string: work/sleep/etc) — **Need to verify**

**Action**: Check with SP team if they push these measurement types. If not, request them to add.

---

## Part 4: Alert Types Gap

### ECMP Alert Types (16 types):

From ECMP `EVENT_TYPES` constant:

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

**CMP Alert Table** (`smart_monitoring_device_alerts`):
- Has `alertType` column (VARCHAR 100)
- Has `severity` column (critical, warning, info)
- Has `metadata` JSON for additional data

**Action**: Ensure SP pushes alerts with these exact `alertType` values and proper severity mapping:

| Alert Type | Severity | Priority |
|-----------|----------|----------|
| `sos` | critical | Highest |
| `fall` | critical | Highest |
| `health_abnormal` | critical | High |
| `enter_restricted_zone` | critical | High |
| `exit_safety_zone` | critical | High |
| `high_temperature` | warning | Medium |
| `low_temperature` | warning | Medium |
| `high_heart_rate` | warning | Medium |
| `low_heart_rate` | warning | Medium |
| `standstill` | warning | Medium |
| `watch_off` | warning | Medium |
| `helmet_off` | warning | Medium |
| `geo_fence` | warning | Medium |
| `low_battery` | info | Low |
| `clock_in` | info | Low |
| `area_in` | info | Low |

---

## Part 5: Events Data Completeness

### What ECMP UI Needs from Events:

**Events Tab** (`/api/smart-watch/charts/alert-events`):
```typescript
interface ISmartWatchEvent {
  id: string                    // Alert ID
  sn: string                    // Device serial number
  company_code: string
  name: string                  // Device name (need to JOIN devices table)
  timestamp: string             // Alert timestamp
  trigger_time: string          // When alert was triggered
  event_types: string[]         // Array of event types
  latitude: number
  longitude: number
  heart_rate?: number           // Snapshot at alert time
  temperature?: number
  battery?: number
  // ... other sensor values at alert time
}
```

**CMP Has**:
- ✅ `smart_monitoring_device_alerts` table with:
  - `alertId`, `deviceSn`, `alertType`, `timestamp`, `metadata`
- ✅ Can JOIN with `smart_monitoring_devices` to get device name
- ✅ Can store sensor snapshot in `metadata` JSON

**Transform Required**:
```typescript
// ECMP expects array of event_types, but CMP has 1 alert per row
// Need to group by timestamp + deviceSn and aggregate alertTypes

Example:
CMP data:
[
  { deviceSn: 'SW001', alertType: 'high_heart_rate', timestamp: '10:00', metadata: {...} },
  { deviceSn: 'SW001', alertType: 'high_temperature', timestamp: '10:00', metadata: {...} }
]

→ Transform to ECMP format:
{
  sn: 'SW001',
  event_types: ['high_heart_rate', 'high_temperature'],
  timestamp: '10:00',
  heart_rate: metadata.heart_rate,
  temperature: metadata.temperature,
  // ...
}
```

**Gap**: Need to ensure SP pushes sensor values in alert `metadata`:
```json
{
  "alertType": "high_heart_rate",
  "metadata": {
    "latitude": 22.3,
    "longitude": 114.1,
    "heart_rate": 120,
    "temperature": 36.8,
    "battery": 75,
    "blood_oxygen": 98
  }
}
```

---

## Part 6: Smart Watch Device Fields Gap

### Fields Added in Migration 001 (13 columns):

✅ Already planned:
1. `description` — Device description
2. `color` — UI display color
3. `type` — Device type (default: 'smart_watch')
4. `mode` — Device mode
5. `location_id` — FK to locations table
6. `location_timeout` — Timeout value
7. `location_timeout_unit` — Timeout unit
8. `health_event_timeout` — Health event timeout
9. `in_boundary` — Boundary check (JSON)
10. `restricted_zones` — Restricted zones (JSON array)
11. `safety_zones` — Safety zones (JSON array)
12. `latest_event` — Latest event type
13. `computed_status` — Device status (ACTIVE/IDLE/INACTIVE)

### Additional Fields from ISmartWatch Interface:

**Already covered by measurements**:
- ✅ `heart_rate`, `temperature`, `blood_oxygen`, `blood_pressure_*`, `step_count`, etc.
- ✅ `battery`, `rssi`, `longitude`, `latitude`

**Boolean alert flags** (computed from recent alerts):
- ✅ `standstill`, `sos`, `fall`, `health_abnormal`, `watch_off`, `helmet_off`, `clock_in`, `area_in`, `geo_fence`
- **Strategy**: Compute from `smart_monitoring_device_alerts` WHERE `timestamp > NOW() - INTERVAL 10 MINUTE`

**Groups array**:
- ✅ `groups: ISmartWatchGroup[]`
- **Strategy**: JOIN with `smart_monitoring_device_group_devices` + `smart_monitoring_device_groups`

**Conclusion**: ✅ All fields can be mapped or computed from CMP data.

---

## Part 7: UI Tab Requirements

### Tab 1: Events Tab

**API**: `GET /api/smart-watch/charts/alert-events`

**Query Parameters**:
- `from` (ISO date)
- `to` (ISO date)
- `company_code`
- `text_search` (device name)
- `event_types[]` (filter by types)

**Data Source**:
- Table: `smart_monitoring_device_alerts`
- JOIN: `smart_monitoring_devices` (for device name)

**Missing Data**: ❌ None, but need to:
1. Group alerts by (deviceSn, timestamp) if multiple alerts at same time
2. Aggregate alertTypes into array
3. Extract sensor values from metadata

**Status**: ✅ Can implement with existing data

---

### Tab 2: Smart Watch Tab

**API**: `GET /api/smart-watch`

**Query Parameters**:
- `company_code`
- `group_ids[]` (filter by groups)
- `text_search` (device name or SN)
- `location_id` (filter by location)

**Data Source**:
- Table: `smart_monitoring_devices`
- JOIN: `device_latest_measurements` (for latest sensor values)
- JOIN: `smart_monitoring_device_alerts` (for recent alerts)
- JOIN: `smart_monitoring_device_group_devices` (for groups)

**Missing Data**:
- ❌ Groups feature (need tables + APIs)
- ❌ Locations table (need table + APIs)

**Status**: ⚠️ Need to implement Groups + Locations first

---

### Tab 3: Analytics Tab

**API**: `GET /api/smart-watch/charts/device-monitoring`

**Query Parameters**:
- `id` (device serial number)
- `from` (ISO date)
- `to` (ISO date)
- `minutes` (aggregation interval)

**Response**:
```typescript
interface ISmartWatchMonitoringCharts {
  heart_rate: { timestamp: string, value: number }[]
  temperature: { timestamp: string, value: number }[]
  blood_oxygen: { timestamp: string, value: number }[]
  blood_pressure_systolic: { timestamp: string, value: number }[]
  blood_pressure_diastolic: { timestamp: string, value: number }[]
  battery: { timestamp: string, value: number }[]
  step_count: { timestamp: string, value: number }[]
  // ...
}
```

**Data Source**:
- Table: `smart_monitoring_device_measurements`
- Query: WHERE `deviceSn = X AND observedAt BETWEEN from AND to`
- Group by measurement type
- Aggregate by time interval (minutes)

**Missing Data**: ❌ None

**Performance Concern**: ⚠️ Time-series queries on MySQL can be slow
- **Solution**: Add composite index `(deviceSn, observedAt, measurementType)`
- **Alternative**: Pre-aggregate to hourly/daily summary tables

**Status**: ✅ Can implement, but need performance optimization

---

## Part 8: Priority Breakdown

### P0 (Must Have for MVP) — Core APIs:

✅ **Already completed in previous implementation**:
1. ✅ `GET /api/smart-watch` — List devices (basic, without groups/locations filter)
2. ✅ `GET /api/smart-watch/:id` — Get device detail
3. ✅ `GET /api/smart-watch/charts/alert-events` — List alert events
4. ✅ `GET /api/smart-watch/charts/alert-event/:id` — Get alert event detail
5. ✅ `GET /api/smart-watch/charts/device-monitoring` — Monitoring charts

### P1 (High Priority) — Essential for Full UI:

❌ **Need to implement**:
6. Groups Feature (5 APIs + 2 tables)
7. Locations Feature (4 APIs + 1 table)
8. Settings Feature (3 APIs + 1 table)
9. Add missing columns to `smart_monitoring_devices` (13 columns)

### P2 (Medium Priority) — Nice to Have:

❌ **Can implement later**:
10. Messages Feature (2 APIs + 3 tables)
11. Alert Recipients Feature (4 APIs)
12. Device CRUD operations (Create, Update, Delete)
13. Device bulk operations

### P3 (Low Priority) — Advanced Features:

❌ **Optional**:
14. Location history APIs
15. Alert statistics APIs
16. Configuration APIs (device config)

---

## Part 9: SQL Migration Files Needed

### Migration 001: ✅ Add Columns to smart_monitoring_devices
**Status**: Already created

### Migration 002: ✅ Add Performance Indexes
**Status**: Already created

### Migration 003: ❌ Create Locations Table
**Status**: **NEED TO CREATE**

### Migration 004: ❌ Create Groups Tables (2 tables)
**Status**: **NEED TO CREATE**

### Migration 005: ❌ Create Settings Table
**Status**: **NEED TO CREATE**

### Migration 006: ❌ Create Messages Tables (3 tables)
**Status**: **NEED TO CREATE** (P2 priority)

---

## Part 10: Summary - What's Missing

### Tables: 5 missing (7 if count junction tables)
1. ❌ `smart_monitoring_device_locations`
2. ❌ `smart_monitoring_device_groups`
3. ❌ `smart_monitoring_device_group_devices` (junction)
4. ❌ `smart_monitoring_device_settings`
5. ❌ `smart_monitoring_device_messages`
6. ❌ `smart_monitoring_device_message_groups` (junction)
7. ❌ `smart_monitoring_device_message_devices` (junction)

### Columns: 13 added in migration 001 ✅

### Measurement Types: Need to verify with SP
- ❓ `fatigue`
- ❓ `onBody`
- ❓ `standstill`
- ❓ `mode`

### Alert Types: 16 types — SP must push all ✅

### Data in Alert Metadata: Need SP to include sensor snapshot
- ❌ `metadata.latitude`
- ❌ `metadata.longitude`
- ❌ `metadata.heart_rate`
- ❌ `metadata.temperature`
- ❌ `metadata.battery`
- ❌ (all sensor values at alert time)

---

## Next Steps

1. ✅ P0 APIs already implemented (5 APIs)
2. ❌ Create migrations 003-006 for missing tables
3. ❌ Implement P1 APIs (Groups, Locations, Settings)
4. ❌ Coordinate with SP team to:
   - Push missing measurement types
   - Include sensor snapshot in alert metadata
   - Ensure all 16 alert types are pushed with correct severity
5. ❌ Performance testing with real data
6. ❌ UI integration testing

**Recommendation**: Start with migrations 003-005 (Groups, Locations, Settings) before implementing P1 APIs.
