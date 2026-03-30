# Smart Watch Schema Analysis & Migration Plan

Documentation phân tích schema và APIs cho việc migrate ECMP Smart Watch từ `viact-hardware-integration` sang CMP `viact-cmp-vendor-api`.

---

## Context

**Hiện tại**: ECMP UI (viact-app) call APIs từ `viact-hardware-integration` service
**Mục tiêu**: ECMP UI call APIs từ CMP service, giữ nguyên UI code
**Strategy**: CMP APIs phải trả về response shape giống hệt ECMP APIs

---

## Documents Overview

### [01-ecmp-smart-watch-schema.md](./01-ecmp-smart-watch-schema.md)
**ECMP Schema & APIs** (Hybrid Architecture: MySQL + ClickHouse)

- ✅ **10 tables total** (6 MySQL + 4 ClickHouse):

  **MySQL Tables** (viact-hardware-integration):
  - `smart_watches` (48 columns) — device info + latest sensor values
  - `smart_watch_locations` — location entities
  - `smart_watch_groups` — device groups
  - `smart_watch_group_watches` — many-to-many junction
  - `smart_watch_settings` — alert settings
  - `smart_watch_messages` — messaging feature

  **ClickHouse Tables** (time-series):
  - `smart_watch_events` — real-time sensor readings (heart rate, temp, GPS, etc.)
  - `smart_watch_alert_events` — alert events (16 types: sos, fall, health thresholds, etc.)
  - `raw_data` — MQTT queue
  - `processed_events` — post-processing storage

- ✅ **40+ APIs** mà ECMP UI đang call:
  - Device management (CRUD)
  - Configuration
  - Monitoring & charts
  - Location tracking
  - Groups management
  - Settings & alert channels
  - Messages

- ✅ **TypeScript interface** `ISmartWatch` (48 fields)

**Key features**:
- Health monitoring (heart rate, temperature, blood pressure, blood oxygen, etc.)
- GPS location tracking
- Safety alerts (SOS, fall detection, standstill)
- Geo-fence & zone-based alerts
- Device grouping
- Real-time status (ACTIVE/IDLE/INACTIVE)

---

### [02-cmp-smart-monitoring-devices-schema.md](./02-cmp-smart-monitoring-devices-schema.md)
**CMP Schema & Data Model** (All MySQL Architecture)

- ✅ **4 tables** trong viact-cmp-vendor-api (all MySQL):
  - `smart_monitoring_devices` (10 columns) — device info
  - `smart_monitoring_device_measurements` — time-series health data
  - `smart_monitoring_device_alerts` — alert events
  - `device_latest_measurements` — cache table

- ✅ **Data flow**: SP push data → CMP Open API → MySQL tables → CMP Internal API → ECMP UI

- ✅ **Normalized structure**:
  - ECMP: Hybrid (MySQL flat + ClickHouse time-series)
  - CMP: All MySQL (normalized rows)

**Key differences**:
- **Database**: ECMP uses ClickHouse for events/alerts (fast), CMP uses MySQL only (need optimization)
- **ID strategy**: CMP dùng `deviceSn` (string), ECMP dùng `id` (UUID = SN)
- **Data structure**: CMP vertical storage (rows), ECMP flat + columnar
- **Performance**: ClickHouse ~5x faster for time-series, CMP need careful indexing
- **Worker context**: CMP có thêm worker info (bonus feature)
- **Groups**: CMP chưa có (cần implement)
- **Settings/Messages**: CMP chưa có (optional)

**Includes**:
- ✅ Data sync strategies (ClickHouse → MySQL)
- ✅ Performance optimization guide (indexes, partitioning, retention policy)
- ✅ Batch sync implementation example

---

### [03-mapping-gap-analysis.md](./03-mapping-gap-analysis.md)
**Chi Tiết Gap Analysis**

#### ✅ Fields map trực tiếp (7 fields)
- `id`, `sn`, `company_code`, `name`, `created_at`, `updated_at`, `timestamp`
- Chỉ cần rename/transform trong response

#### ✅ Fields từ measurements (10+ fields)
- Health metrics: heart_rate, temperature, blood_oxygen, blood_pressure, etc.
- Location: longitude, latitude (parse từ JSON)
- Device status: battery, rssi, isConnected
- Strategy: Query `device_latest_measurements` → parse values

#### ❌ Fields thiếu trong CMP (cần thêm)

**1. Device config (4 fields)** — **Mức độ: Cao**
- `description`, `color`, `type`, `mode`
- → Thêm vào `smart_monitoring_devices` table hoặc metadata

**2. Event/Alert (3 fields)** — **Mức độ: Cao**
- `event`, `status`, `action`
- → Query từ `smart_monitoring_device_alerts`

**3. Boolean alert flags (9 fields)** — **Mức độ: Cao**
- `standstill`, `sos`, `fall`, `health_abnormal`, `watch_off`, `helmet_off`, `clock_in`, `area_in`, `geo_fence`
- → Query recent alerts + measurements

**4. Location settings (4 fields)** — **Mức độ: Trung bình**
- `location_id`, `location_timeout`, `location_timeout_unit`, `health_event_timeout`
- → Thêm columns

**5. Safety zones (3 fields)** — **Mức độ: Cao**
- `in_boundary`, `restricted_zones`, `safety_zones` (JSON)
- → Thêm columns (TEXT JSON)

**6. Groups (1 field)** — **Mức độ: Trung bình**
- `groups[]`
- → Cần implement 2 tables mới + APIs

**Total**: **13 columns** cần thêm vào `smart_monitoring_devices`

---

### [04-implementation-plan.md](./04-implementation-plan.md)
**Detailed Implementation Plan**

#### Phase 0: Database Schema (P0)
```sql
ALTER TABLE smart_monitoring_devices
  ADD COLUMN description TEXT NULL,
  ADD COLUMN color VARCHAR(50) DEFAULT 'blue',
  ADD COLUMN type VARCHAR(100) DEFAULT 'smart_watch',
  ADD COLUMN mode VARCHAR(100) NULL,
  ADD COLUMN location_id VARCHAR(255) NULL,
  ADD COLUMN location_timeout INTEGER NULL,
  ADD COLUMN location_timeout_unit VARCHAR(20) DEFAULT 'minutes',
  ADD COLUMN health_event_timeout INTEGER DEFAULT 10,
  ADD COLUMN in_boundary TEXT NULL,
  ADD COLUMN restricted_zones TEXT NULL,
  ADD COLUMN safety_zones TEXT NULL,
  ADD COLUMN latest_event VARCHAR(100) NULL,
  ADD COLUMN computed_status VARCHAR(50) NULL;
```

#### Phase 1: Core APIs (P0 - MVP)
- ✅ 11 core endpoints:
  - Device CRUD
  - Config get/update
  - Monitoring charts
  - Alert events

- ✅ Transform logic: `transformToISmartWatch()`
  - Query measurements
  - Query recent alerts
  - Parse location JSON
  - Compute status
  - Map to ISmartWatch interface

#### Phase 2: Groups (P2)
- Create 2 tables: `smart_monitoring_device_groups`, junction table
- Implement 5 CRUD APIs
- Update device APIs to support group filtering

#### Phase 3: Settings & Messages (P3 - Optional)
- Reuse existing notification settings hoặc tạo mới
- Implement messaging tables + APIs (nếu UI cần)

---

### [05-performance-benchmark.md](./05-performance-benchmark.md)
**Performance Testing & Benchmarks** (ClickHouse vs MySQL)

- ✅ **Architecture comparison** — ClickHouse columnar vs MySQL row-based
- ✅ **Expected degradation** — 2-5x slower acceptable, >10x blocker
- ✅ **7 test groups** with detailed test cases:
  - Device list queries (100-500 devices)
  - Monitoring charts (24h, 7d, multi-device)
  - Alert queries (single device, company-wide)
- ✅ **Storage benchmarks** — 27.5x increase expected (4GB → 110GB for 30 days)
- ✅ **Index recommendations** — 5 critical indexes (~26GB total)
- ✅ **Optimization techniques**:
  - N+1 query elimination
  - Denormalization strategy (siteId)
  - Partitioning (monthly)
  - Summary tables (hourly pre-aggregation)
- ✅ **Acceptance criteria** — P95 latency targets per query type
- ✅ **Test results template** — Ready for actual benchmarking

**Key Metrics**:
- Device list: <300ms target (vs 30ms ClickHouse)
- 24h chart: <1000ms target (vs 150ms ClickHouse)
- 7d chart: <3000ms target (vs 500ms ClickHouse)
- Aggregations: <5000ms target (vs 800ms ClickHouse)

---

## Quick Stats

| Metric | ECMP | CMP (current) | Gap |
|--------|------|---------------|-----|
| **Database** | **MySQL + ClickHouse** | **MySQL only** | Need performance optimization |
| Tables | 10 (6 MySQL + 4 ClickHouse) | 4 MySQL | 2 tables (groups, settings) |
| Main table columns | 48 | 10 | **+13 columns needed** |
| APIs | 40+ | 0 | **~15 APIs needed (P0)** |
| Features | Full | Partial | Groups, Settings, Messages missing |
| Query Performance | Fast (ClickHouse columnar) | Slower (MySQL rows) | **Need critical indexes** |
| Storage | Optimized (ClickHouse compressed) | ~10-20x larger (MySQL) | Need retention policy |

---

## Priority Breakdown

### P0 (MVP - Must Have)
- [x] Schema analysis ✅
- [ ] Add 13 columns to DB
- [ ] **CRITICAL**: Add performance indexes (replace ClickHouse)
- [ ] Update model definitions
- [ ] Implement 11 core APIs
- [ ] Transform logic (measurements → flat structure)
- [ ] Alert query logic
- [ ] Performance testing (compare với ClickHouse baseline)

**Estimated effort**: 4-6 days (added performance optimization)

### P1 (Enhanced - Should Have)
- [ ] Safety zones logic
- [ ] Location tracking APIs
- [ ] Settings APIs

**Estimated effort**: 2-3 days

### P2 (Groups - Nice to Have)
- [ ] Create group tables
- [ ] Implement group APIs
- [ ] Update device filtering

**Estimated effort**: 2-3 days

### P3 (Optional)
- [ ] Messages feature (if UI needs it)
- [ ] Weather warnings

**Estimated effort**: 3-4 days (if needed)

---

## Key Decisions

### ✅ Confirmed
1. **Database architecture**: CMP all-MySQL (no ClickHouse) — simpler but need optimization
2. **ID mapping**: CMP `deviceSn` → ECMP `id` (alias `sn`)
3. **Storage strategy**: Add 13 columns (Option A) — better performance + query-able
4. **Transform logic**: Runtime transform từ time-series → flat (không duplicate data)
5. **Alert flags**: Query recent alerts (last 10 minutes) để set boolean flags
6. **Status compute**: Runtime based on alerts + measurements timestamps
7. **Performance**: CRITICAL indexes required (composite indexes on deviceSn + observedAt + measurementType)

### ⚠️ Needs Discussion
1. **Performance baseline**: Acceptable latency vs ClickHouse (target: <2s for 1M rows)
2. **Data retention**: How long to keep measurements? (recommend: 90 days)
3. **Partitioning**: Enable monthly partitions for >10M measurements?
4. **Groups feature**: Required? (UI đang dùng nhiều)
5. **Messages feature**: Required? (cần check UI usage)
6. **Settings**: Reuse notification settings hay tạo mới?
7. **SP coordination**: Measurement types & alert types cần push
8. **Data sync**: Batch job vs dual-write vs stream (for transition period)?

---

## Next Steps

1. **Review docs** với team
2. **Confirm priority** (P0 vs P1 vs P2)
3. **DB migration** (development → staging)
4. **Implement P0 APIs**
5. **Test với ECMP UI** (point UI to CMP)
6. **Gradual rollout** to production

---

## Notes for SP Team

**Measurement types cần push**:
- Health: `heartRate`, `temperature`, `bloodOxygen`, `systolic`, `diastolic`, `stepCount`, `calorie`, `distanceTravel`, `fatigue`, `onBody`
- Device: `battery`, `signalStrength`, `onlineStatus`
- Location: `location` (JSON: `{ latitude, longitude }`)
- Status: `standstill`, `clock_in`

**Alert types cần push**:
- Critical: `sos`, `fall`, `enter_restricted_zone`, `exit_safety_zone`, `health_abnormal`
- Warning: `high_heart_rate`, `low_heart_rate`, `high_temperature`, `low_temperature`, `standstill`, `watch_off`, `helmet_off`, `geo_fence`
- Info: `low_battery`, `area_in`, `clock_in`

---

**Generated**: 2026-03-29
**Status**: ✅ Analysis Complete — Ready for Implementation
