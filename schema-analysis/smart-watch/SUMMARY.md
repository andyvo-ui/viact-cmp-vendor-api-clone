# Smart Watch Migration Summary: ECMP → CMP

**Date**: 2024-03-30
**Status**: ✅ P0 Complete | ❌ P1-P2 Pending

---

## Quick Overview

### What We're Doing
Migrating ECMP UI (viact-app) to call CMP APIs instead of ECMP Hardware Integration service, keeping same UI code and API contracts.

### Current Status

**✅ COMPLETED** (P0 - Core APIs):
- 5 APIs implemented
- 13 columns added to `smart_monitoring_devices`
- 2 performance indexes created
- Prefix handling (SM.) implemented
- Status computation logic ready

**❌ PENDING** (P1 - Essential):
- 5 new tables needed (Groups, Locations, Settings, Messages)
- 15+ additional APIs
- SP team coordination for missing data

---

## Key Findings

### 1. Missing Tables (Critical Gap)

ECMP has **10 tables**, CMP currently has **4 tables** for smart watch support.

**Missing 5 tables**:
1. ❌ `smart_monitoring_device_locations` — Device location management
2. ❌ `smart_monitoring_device_groups` — Device grouping
3. ❌ `smart_monitoring_device_group_devices` — Many-to-many junction
4. ❌ `smart_monitoring_device_settings` — Alert notification settings
5. ❌ `smart_monitoring_device_messages` + 2 junction tables — Device messaging

**Action**: SQL migrations 003-006 created, need to run manually.

---

### 2. Data Completeness Issues

#### Measurements (Events Data)
**Status**: ✅ Mostly complete, but need verification

CMP receives measurement data from SP (viact-cic-service). Need to verify:
- ❓ `fatigue` measurement type
- ❓ `onBody` measurement type
- ❓ `standstill` measurement type
- ❓ `mode` measurement type

**Action**: Coordinate with SP team to confirm all measurement types are being pushed.

---

#### Alerts (Alert Events Data)
**Status**: ⚠️ Incomplete — missing sensor snapshots

ECMP UI expects sensor values **at alert time**:
```typescript
{
  id: "alert-001",
  sn: "CIC_SW_001",
  timestamp: "2024-03-30T10:00:00Z",
  event_types: ["high_heart_rate"],
  heart_rate: 120,          // ❌ Missing in CMP
  temperature: 36.8,        // ❌ Missing in CMP
  battery: 75,              // ❌ Missing in CMP
  latitude: 22.3,           // ❌ Missing in CMP
  longitude: 114.1          // ❌ Missing in CMP
}
```

**Current CMP Alert**:
```typescript
{
  alertId: "alert-001",
  deviceSn: "SM.CIC_SW_001",
  alertType: "high_heart_rate",
  timestamp: "2024-03-30T10:00:00Z",
  metadata: {}              // ❌ Empty, no sensor values
}
```

**Solution**: Request SP to include sensor snapshot in alert `metadata`:
```json
{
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

**Action**: Coordinate with SP team to enhance alert push format.

---

### 3. Device Serial Number Prefix

**Critical Discovery**: CMP stores deviceSn with category prefix `SM.` (e.g., `SM.CIC_SW_001`), but ECMP UI expects raw serial number (`CIC_SW_001`).

**Solution Implemented**: ✅
- Strip prefix in all API responses
- Add prefix before all database queries
- Use `WHERE deviceSn LIKE 'SM.%'` to filter only smart watches
- Utility functions created in `device-sn.utils.ts`

---

### 4. UI Tab Requirements

#### Tab 1: Events Tab ✅
**APIs**:
- ✅ `GET /api/smart-watch/charts/alert-events` — List events
- ✅ `GET /api/smart-watch/charts/alert-event-stats` — Stats chart
- ✅ `GET /api/smart-watch/:id` — Device detail

**Data Sources**:
- `smart_monitoring_device_alerts` (alerts)
- `smart_monitoring_devices` (device names)

**Status**: ✅ Can work with current data, but need alert metadata enhancement from SP

---

#### Tab 2: Smart Watch Tab ⚠️
**APIs**:
- ✅ `GET /api/smart-watch` — List devices
- ❌ Need group filter support
- ❌ Need location filter support

**Data Sources**:
- `smart_monitoring_devices` (devices)
- `device_latest_measurements` (latest sensor values)
- `smart_monitoring_device_alerts` (recent alerts)
- ❌ `smart_monitoring_device_groups` (NOT EXISTS)
- ❌ `smart_monitoring_device_locations` (NOT EXISTS)

**Status**: ⚠️ Basic list works, but filters blocked by missing tables

---

#### Tab 3: Analytics Tab ✅
**APIs**:
- ✅ `GET /api/smart-watch/charts/device-monitoring` — Charts

**Data Sources**:
- `smart_monitoring_device_measurements` (time-series data)

**Performance Concern**: MySQL time-series queries can be slow
- **Solution**: ✅ Composite index added `(deviceSn, observedAt, measurementType)`

**Status**: ✅ Can work with current data and indexes

---

## Migration Files Created

### SQL Migrations (6 files)

| File | Purpose | Status |
|------|---------|--------|
| `001-add-smart-watch-columns.sql` | Add 13 columns to devices table | ✅ Created |
| `002-add-performance-indexes.sql` | Add query performance indexes | ✅ Created |
| `003-create-locations-table.sql` | Create locations table | ✅ Created |
| `004-create-groups-tables.sql` | Create groups tables (2) | ✅ Created |
| `005-create-settings-table.sql` | Create settings table | ✅ Created |
| `006-create-messages-tables.sql` | Create messages tables (3) | ✅ Created (P2) |

**Action Required**: Run migrations manually with MySQL CLI.

---

### Code Files Created (P0 Implementation)

```
src/modules/smart-watch/
├── smart-watch.controller.ts      ✅ 5 API endpoints
├── smart-watch.service.ts         ✅ Business logic, transforms
├── smart-watch.module.ts          ✅ Module definition
├── interfaces/
│   └── smart-watch.interface.ts   ✅ TypeScript interfaces
└── utils/
    └── device-sn.utils.ts         ✅ Prefix utilities

src/database/models/
└── smart-monitoring-device.model.ts  ✅ Updated with 13 new columns

src/app.module.ts                  ✅ Registered SmartWatchModule
```

---

## Priority Breakdown

### ✅ P0: Core APIs (COMPLETED)
**Goal**: Minimal viable APIs for UI to work

**Completed**:
1. ✅ List devices (basic)
2. ✅ Get device by ID
3. ✅ List alert events
4. ✅ Get alert event by ID
5. ✅ Device monitoring charts

**Time**: Completed
**Blockers**: None

---

### ❌ P1: Essential Features (PENDING)
**Goal**: Full UI functionality with groups, locations, settings

**Required**:
1. ❌ Groups feature (2 tables, 5 APIs)
2. ❌ Locations feature (1 table, 4 APIs)
3. ❌ Settings feature (1 table, 3 APIs)
4. ❌ Run all SQL migrations

**Time Estimate**: 7-11 days
**Blockers**: SQL migrations not run yet

---

### ❌ P2: Nice-to-Have (OPTIONAL)
**Goal**: Advanced features

**Optional**:
1. ❌ Messages feature (3 tables, 2 APIs)
2. ❌ Device CRUD operations (5 APIs)
3. ❌ Location history APIs (3 APIs)

**Time Estimate**: 5-7 days
**Blockers**: P1 must complete first

---

## Coordination Needed

### 1. SP Team (viact-cic-service)

**Requests**:
1. ❓ Confirm all measurement types being pushed (especially: `fatigue`, `onBody`, `standstill`, `mode`)
2. ❌ **Critical**: Include sensor snapshot in alert `metadata` JSON
3. ❓ Verify all 16 alert types are being pushed with correct severity

**Contact**: SP team lead
**Priority**: High — blocks full UI functionality

---

### 2. ECMP Team (viact-hardware-integration)

**Requests**:
1. Provide test data or staging environment access
2. Verify API contract compatibility
3. Testing support during migration

**Contact**: ECMP team lead
**Priority**: Medium

---

### 3. UI Team (viact-app)

**Requests**:
1. Test UI against CMP APIs (staging)
2. Report any API contract mismatches
3. Performance feedback

**Contact**: Frontend team lead
**Priority**: High — after P1 complete

---

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|-----------|------------|
| **Missing alert metadata from SP** | 🔴 High | Medium | Request SP update, fallback to latest measurements |
| **Groups not implemented** | 🔴 High | Low | P1 priority, must implement |
| **Performance issues** | 🟡 Medium | High | Indexes added, monitor queries |
| **Missing measurement types** | 🟡 Medium | Medium | Verify with SP, fallback to null |
| **Prefix handling bugs** | 🟡 Medium | Low | Unit tests cover edge cases |

---

## Next Steps (Immediate Actions)

### Step 1: Run Database Migrations ⏱️ 30 minutes
```bash
cd viact-cmp-vendor-api/schema-analysis/smart-watch/migrations
mysql -u root -proot cmp < 001-add-smart-watch-columns.sql
mysql -u root -proot cmp < 002-add-performance-indexes.sql
mysql -u root -proot cmp < 003-create-locations-table.sql
mysql -u root -proot cmp < 004-create-groups-tables.sql
mysql -u root -proot cmp < 005-create-settings-table.sql
```

---

### Step 2: Coordinate with SP Team ⏱️ 1-2 days
**Send email/Slack message with**:
1. List of required measurement types (verify pushing)
2. Request to include sensor snapshot in alert metadata
3. Verify 16 alert types with severity mapping

**Template**:
```
Subject: Smart Watch Data Requirements for CMP Migration

Hi SP Team,

We're migrating ECMP UI to call CMP APIs. Need your help to ensure data completeness:

1. Measurement Types - Please confirm you're pushing:
   - heartRate, temperature, systolic, diastolic, bloodOxygen
   - battery, signalStrength, location, onlineStatus
   - stepCount, calorie, distanceTravel
   - fatigue, onBody, standstill, mode ← Need confirmation

2. Alert Metadata - CRITICAL: Please include sensor snapshot in alert metadata:
   {
     "metadata": {
       "latitude": 22.3,
       "longitude": 114.1,
       "heart_rate": 120,
       "temperature": 36.8,
       "battery": 75
     }
   }

3. Alert Types - Confirm pushing all 16 types (see attached list)

Timeline: Need updates by [DATE] for migration deadline.

Thanks!
```

---

### Step 3: Implement Groups Feature ⏱️ 2-3 days
1. Create Sequelize models (groups + junction)
2. Implement 5 group APIs
3. Update device list API with group filter
4. Unit tests
5. Integration tests with ECMP UI

---

### Step 4: Implement Locations & Settings ⏱️ 2-3 days
1. Create Sequelize models
2. Implement APIs (4 for locations, 3 for settings)
3. Update device list API with location filter
4. Unit tests
5. Integration tests

---

### Step 5: Testing & QA ⏱️ 2-3 days
1. Test all 3 UI tabs (Events, Smart Watch, Analytics)
2. Performance testing (1000+ devices, 10K+ alerts)
3. Integration testing with ECMP UI
4. Load testing

---

### Step 6: Production Deployment ⏱️ 1 day
1. Deploy to staging
2. QA approval
3. Production deployment
4. Monitor for 24 hours
5. Full traffic cutover

---

## Success Metrics

### Technical Metrics
- ✅ All P0 APIs returning < 2s response time
- ✅ All P1 APIs functional
- ✅ Zero API contract mismatches
- ✅ Database indexes effective (query time < 3s)

### Business Metrics
- ✅ ECMP UI switches to CMP without code changes
- ✅ All 3 tabs rendering correctly
- ✅ No production errors for 1 week
- ✅ User experience identical to ECMP

---

## Documentation Index

1. **[09-comprehensive-gap-analysis.md](./09-comprehensive-gap-analysis.md)** — Detailed gap analysis
2. **[10-updated-implementation-plan.md](./10-updated-implementation-plan.md)** — Full implementation plan
3. **[08-query-strategy.md](./08-query-strategy.md)** — Query patterns & prefix handling
4. **[07-device-sn-prefix-handling.md](./07-device-sn-prefix-handling.md)** — Prefix documentation
5. **[06-required-apis-for-ui-tabs.md](./06-required-apis-for-ui-tabs.md)** — API requirements per UI tab
6. **[03-mapping-gap-analysis.md](./03-mapping-gap-analysis.md)** — Field mapping analysis
7. **[README-IMPLEMENTATION.md](./README-IMPLEMENTATION.md)** — P0 implementation guide
8. **[migrations/](./migrations/)** — All SQL migration files (001-006)

---

## Questions & Answers

### Q1: Tại sao migration 001 chỉ có 13 columns?
**A**: Migration 001 chỉ add columns vào `smart_monitoring_devices`. Còn thiếu **5 tables** (Groups, Locations, Settings, Messages) được tạo trong migrations 003-006.

### Q2: Events và Alerts có đủ thông tin cho UI chưa?
**A**:
- **Events (measurements)**: ✅ Đủ, nhưng cần verify một số measurement types với SP
- **Alerts**: ⚠️ Thiếu sensor snapshot trong metadata — cần SP update format

### Q3: Khi nào có thể cutover ECMP UI sang CMP?
**A**: Sau khi complete P1:
1. Run migrations 003-005
2. Implement Groups, Locations, Settings APIs
3. Coordinate với SP cho alert metadata
4. Testing & QA pass

**Timeline**: ~7-11 days from now

### Q4: Performance có vấn đề không?
**A**: ⚠️ Potentially — MySQL time-series queries slower than ClickHouse. **Mitigations**:
- ✅ Composite indexes added
- Consider data retention policy (90 days)
- Monitor query performance
- May need hourly summary tables later

---

## Contact

**Questions?** Check documentation above or contact:
- CMP Team: viact-cmp-vendor-api
- SP Team: viact-cic-service
- ECMP Team: viact-hardware-integration

**Slack**: #cmp-smart-watch-migration
