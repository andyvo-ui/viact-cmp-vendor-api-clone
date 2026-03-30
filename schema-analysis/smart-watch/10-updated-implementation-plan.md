# Updated Implementation Plan: ECMP Smart Watch → CMP Migration

**Date**: 2024-03-30
**Status**: P0 Completed, P1-P2 Pending
**Last Update**: After comprehensive gap analysis

---

## Executive Summary

**Goal**: Migrate ECMP UI to call CMP APIs instead of ECMP Hardware Integration service, maintaining same API contracts and UI code.

**Current Status**:
- ✅ **P0 Complete**: 5 core APIs implemented, 2 performance indexes added, 13 columns added to devices table
- ❌ **P1 Pending**: 5 missing tables (locations, groups, settings, messages), 15+ additional APIs
- ❌ **Coordination Needed**: SP team to push missing measurement types and alert metadata

---

## Phase Breakdown

### ✅ Phase 1: P0 - Core APIs (COMPLETED)

**Duration**: Completed
**Priority**: Critical for MVP

#### Deliverables Completed:

1. ✅ **Database Changes**:
   - Migration 001: Added 13 columns to `smart_monitoring_devices`
   - Migration 002: Added performance indexes

2. ✅ **API Implementations** (5 APIs):
   - `GET /api/smart-watch` — List devices
   - `GET /api/smart-watch/:id` — Get device detail
   - `GET /api/smart-watch/charts/alert-events` — List alert events
   - `GET /api/smart-watch/charts/alert-event/:id` — Get alert event
   - `GET /api/smart-watch/charts/device-monitoring` — Monitoring charts

3. ✅ **Core Features**:
   - Device serial number prefix handling (SM. prefix)
   - Transform CMP vertical data → ECMP flat structure
   - Status computation (ACTIVE/IDLE/INACTIVE)
   - Boolean alert flags computation
   - Measurement aggregation for charts

#### Files Created:
- `src/modules/smart-watch/` (complete module with controller, service, interfaces)
- `src/modules/smart-watch/utils/device-sn.utils.ts` (prefix utilities)
- Schema analysis documentation

---

### ❌ Phase 2: P1 - Essential Tables & APIs (PENDING)

**Duration**: 3-5 days
**Priority**: Required for full UI functionality

#### 2.1. Database Migrations (4 files) ✅ Created

**Status**: SQL files created, need to run manually

1. ✅ **Migration 003**: Create `smart_monitoring_device_locations` table
2. ✅ **Migration 004**: Create `smart_monitoring_device_groups` + `smart_monitoring_device_group_devices` tables
3. ✅ **Migration 005**: Create `smart_monitoring_device_settings` table
4. ✅ **Migration 006**: Create `smart_monitoring_device_messages` + 2 junction tables (P2)

**Action Required**:
```bash
mysql -u root -proot cmp < migrations/003-create-locations-table.sql
mysql -u root -proot cmp < migrations/004-create-groups-tables.sql
mysql -u root -proot cmp < migrations/005-create-settings-table.sql
mysql -u root -proot cmp < migrations/006-create-messages-tables.sql  # P2
```

---

#### 2.2. Groups Feature (High Priority)

**Why**: ECMP UI has group filter on main device list, used extensively

**Tables**:
- `smart_monitoring_device_groups`
- `smart_monitoring_device_group_devices`

**APIs to Implement** (5):
1. `GET /api/smart-watch/smart-watch-groups` — List all groups
2. `POST /api/smart-watch/smart-watch-groups` — Create group
3. `GET /api/smart-watch/smart-watch-groups/:id` — Get group with devices
4. `PUT /api/smart-watch/smart-watch-groups/:id` — Update group
5. `DELETE /api/smart-watch/smart-watch-groups/:id` — Soft delete group

**Update Existing APIs**:
- `GET /api/smart-watch` — Add `group_ids[]` query parameter
- Response include `groups: ISmartWatchGroup[]` array

**Implementation Files**:
```
src/modules/smart-watch/
  ├── groups/
  │   ├── groups.controller.ts
  │   ├── groups.service.ts
  │   └── interfaces/groups.interface.ts
  └── models/
      ├── smart-monitoring-device-group.model.ts
      └── smart-monitoring-device-group-device.model.ts
```

---

#### 2.3. Locations Feature (Medium Priority)

**Why**: Device filtering by location, location management UI

**Table**: `smart_monitoring_device_locations`

**APIs to Implement** (4):
1. `GET /api/smart-watch-location` — List locations
2. `POST /api/smart-watch-location` — Create location
3. `PUT /api/smart-watch-location/:id` — Update location
4. `DELETE /api/smart-watch-location/:id` — Delete location

**Update Existing APIs**:
- `GET /api/smart-watch` — Add `location_id` query parameter

**Implementation Files**:
```
src/modules/smart-watch/
  ├── locations/
  │   ├── locations.controller.ts
  │   ├── locations.service.ts
  │   └── interfaces/locations.interface.ts
  └── models/
      └── smart-monitoring-device-location.model.ts
```

---

#### 2.4. Settings Feature (Medium Priority)

**Why**: Alert notification configuration per site

**Table**: `smart_monitoring_device_settings`

**APIs to Implement** (3):
1. `GET /api/smart-watch/companies/settings` — Get settings by company_code
2. `POST /api/smart-watch/companies/settings` — Create settings
3. `PUT /api/smart-watch/companies/settings` — Update settings

**Implementation Files**:
```
src/modules/smart-watch/
  ├── settings/
  │   ├── settings.controller.ts
  │   ├── settings.service.ts
  │   ├── interfaces/settings.interface.ts
  │   └── dto/
  │       ├── create-settings.dto.ts
  │       └── update-settings.dto.ts
  └── models/
      └── smart-monitoring-device-settings.model.ts
```

---

### ❌ Phase 3: P2 - Nice-to-Have Features (OPTIONAL)

**Duration**: 2-3 days
**Priority**: Can implement later

#### 3.1. Messages Feature

**Tables**:
- `smart_monitoring_device_messages`
- `smart_monitoring_device_message_groups`
- `smart_monitoring_device_message_devices`

**APIs to Implement** (2):
1. `GET /api/smart-watch-message` — List messages (paginated)
2. `POST /api/smart-watch-message/send-message` — Send message

---

#### 3.2. Device CRUD Operations

**APIs to Implement** (5):
1. `POST /api/smart-watch/devices` — Create device
2. `POST /api/smart-watch/devices/bulk` — Bulk create
3. `POST /api/smart-watch/devices/check-device/:id` — Check serial number
4. `DELETE /api/smart-watch/devices/:id` — Delete device
5. `PATCH /api/smart-watch/:id` — Update device (fake event)

---

#### 3.3. Advanced Analytics

**APIs to Implement** (3):
1. `GET /api/smart-watch/location/devices-history` — All devices location history
2. `GET /api/smart-watch/location/device-history/:id` — Single device history
3. `GET /api/smart-watch/location/many-devices-history` — Multiple devices history

---

### ❌ Phase 4: Data Validation & SP Coordination

**Priority**: Critical for data completeness

#### 4.1. Measurement Types Verification

**Action**: Verify with SP team if they push these measurement types:

| Measurement Type | Status | Action |
|-----------------|--------|--------|
| `heartRate` | ✅ Likely pushing | Verify |
| `temperature` | ✅ Likely pushing | Verify |
| `systolic`, `diastolic` | ✅ Likely pushing | Verify |
| `bloodOxygen` | ✅ Likely pushing | Verify |
| `battery` | ✅ Likely pushing | Verify |
| `signalStrength` | ✅ Likely pushing | Verify |
| `location` | ✅ Likely pushing | Verify |
| `onlineStatus` | ✅ Likely pushing | Verify |
| `stepCount` | ✅ Likely pushing | Verify |
| `calorie` | ✅ Likely pushing | Verify |
| `distanceTravel` | ✅ Likely pushing | Verify |
| `fatigue` | ❓ Unknown | **Request SP to add** |
| `onBody` | ❓ Unknown | **Request SP to add** |
| `standstill` | ❓ Unknown | **Request SP to add** |
| `mode` | ❓ Unknown | **Request SP to add** |

---

#### 4.2. Alert Types Verification

**Action**: Ensure SP pushes all 16 alert types with correct severity:

| Alert Type | Severity | Confirmed? |
|-----------|----------|-----------|
| `sos` | critical | ❓ |
| `fall` | critical | ❓ |
| `health_abnormal` | critical | ❓ |
| `enter_restricted_zone` | critical | ❓ |
| `exit_safety_zone` | critical | ❓ |
| `high_temperature` | warning | ❓ |
| `low_temperature` | warning | ❓ |
| `high_heart_rate` | warning | ❓ |
| `low_heart_rate` | warning | ❓ |
| `standstill` | warning | ❓ |
| `watch_off` | warning | ❓ |
| `helmet_off` | warning | ❓ |
| `geo_fence` | warning | ❓ |
| `low_battery` | info | ❓ |
| `clock_in` | info | ❓ |
| `area_in` | info | ❓ |

---

#### 4.3. Alert Metadata Enhancement

**Current Problem**: ECMP UI expects sensor snapshot at alert time:
```typescript
interface ISmartWatchEvent {
  heart_rate?: number       // ❌ Missing in CMP alerts
  temperature?: number      // ❌ Missing
  battery?: number          // ❌ Missing
  latitude?: number         // ❌ Missing
  longitude?: number        // ❌ Missing
}
```

**Solution**: Request SP to include sensor values in alert `metadata`:

```json
{
  "siteId": "SITE001",
  "deviceSn": "SM.CIC_SW_001",
  "alertType": "high_heart_rate",
  "severity": "warning",
  "timestamp": "2024-03-30T10:00:00Z",
  "metadata": {
    "latitude": 22.3,
    "longitude": 114.1,
    "heart_rate": 120,
    "temperature": 36.8,
    "battery": 75,
    "blood_oxygen": 98,
    "systolic": 130,
    "diastolic": 85
  }
}
```

**Action**: Coordinate with SP team to update alert push format.

---

## Testing Plan

### Unit Tests
- [ ] Prefix utilities (strip/add prefix)
- [ ] Status computation logic
- [ ] Measurement parsing and aggregation
- [ ] Alert grouping by timestamp

### Integration Tests
- [ ] GET /api/smart-watch (with filters)
- [ ] GET /api/smart-watch/:id (with/without prefix)
- [ ] GET /api/smart-watch/charts/alert-events (time range, filters)
- [ ] GET /api/smart-watch/charts/device-monitoring (aggregation)
- [ ] Groups APIs (CRUD + device assignment)
- [ ] Locations APIs (CRUD)
- [ ] Settings APIs (CRUD)

### Performance Tests
- [ ] Query 1000 devices with measurements (< 2s)
- [ ] Query 10K alerts with time range (< 3s)
- [ ] Monitoring charts with 1 month data (< 5s)
- [ ] Index effectiveness verification

### E2E Tests
- [ ] ECMP UI → CMP API integration
- [ ] All 3 tabs rendering correctly
- [ ] Filters working (groups, locations, text search)
- [ ] Charts rendering with correct data
- [ ] Alert events list with proper device names

---

## Deployment Checklist

### Pre-deployment
- [ ] Run all 6 SQL migrations (001-006)
- [ ] Verify indexes created successfully
- [ ] Verify foreign key constraints
- [ ] Check column defaults and constraints

### Deployment
- [ ] Deploy new CMP code (smart-watch module)
- [ ] Update environment variables if needed
- [ ] Restart CMP service

### Post-deployment
- [ ] Health check: All APIs returning 200
- [ ] Verify device list loads correctly
- [ ] Verify prefix stripping works
- [ ] Check logs for errors
- [ ] Monitor query performance

### Rollback Plan
- [ ] Revert code deployment
- [ ] Keep database migrations (adding columns is safe)
- [ ] Switch ECMP UI back to ECMP service

---

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|-----------|------------|
| Missing measurement types from SP | High | Medium | Verify with SP team early, fallback to null values |
| Missing alert metadata (sensor snapshot) | High | Medium | Request SP update, compute from latest measurements |
| Performance issues with time-series queries | Medium | High | Add composite indexes, implement data retention |
| Groups/Locations not implemented | High | Low | P1 priority, must implement before full migration |
| Prefix handling bugs | Medium | Low | Comprehensive unit tests, careful validation |
| N+1 query problems | Medium | Medium | Use eager loading, batch queries |

---

## Timeline Estimate

| Phase | Duration | Dependencies |
|-------|----------|-------------|
| ✅ P0 APIs | Completed | None |
| P1 Migrations | 1 day | None |
| P1 Groups Feature | 2-3 days | Migrations 004 |
| P1 Locations Feature | 1-2 days | Migrations 003 |
| P1 Settings Feature | 1-2 days | Migrations 005 |
| SP Coordination | Ongoing | SP team availability |
| Testing & QA | 2-3 days | All features complete |
| **Total** | **~7-11 days** | Parallel work possible |

---

## Next Immediate Steps

### Step 1: Run Database Migrations (30 minutes)
```bash
cd viact-cmp-vendor-api/schema-analysis/smart-watch/migrations
mysql -u root -proot cmp < 001-add-smart-watch-columns.sql
mysql -u root -proot cmp < 002-add-performance-indexes.sql
mysql -u root -proot cmp < 003-create-locations-table.sql
mysql -u root -proot cmp < 004-create-groups-tables.sql
mysql -u root -proot cmp < 005-create-settings-table.sql
```

### Step 2: Coordinate with SP Team (1-2 days)
- Send list of required measurement types
- Request alert metadata enhancement
- Verify 16 alert types are being pushed

### Step 3: Implement Groups Feature (2-3 days)
- Create Sequelize models
- Implement 5 group APIs
- Update device list API with group filter
- Test with ECMP UI

### Step 4: Implement Locations & Settings (2-3 days)
- Create Sequelize models
- Implement APIs
- Test with ECMP UI

### Step 5: End-to-End Testing (2-3 days)
- Test all 3 UI tabs
- Performance testing
- Integration testing

---

## Success Criteria

- ✅ All P0 APIs working
- ✅ All SQL migrations applied successfully
- ✅ Groups feature fully functional
- ✅ Locations feature fully functional
- ✅ Settings feature fully functional
- ✅ ECMP UI can switch to CMP APIs without code changes
- ✅ All 3 tabs (Events, Smart Watch, Analytics) rendering correctly
- ✅ Query performance meets SLA (< 3s for common queries)
- ✅ SP pushing all required measurement types and alert metadata
- ✅ Zero production errors after 1 week

---

## Documentation

- ✅ [09-comprehensive-gap-analysis.md](./09-comprehensive-gap-analysis.md) — Full gap analysis
- ✅ [08-query-strategy.md](./08-query-strategy.md) — Query patterns and prefix handling
- ✅ [07-device-sn-prefix-handling.md](./07-device-sn-prefix-handling.md) — Prefix documentation
- ✅ [README-IMPLEMENTATION.md](./README-IMPLEMENTATION.md) — P0 implementation guide
- ✅ All SQL migration files with comments

---

## Contact & Support

**CMP Team**: viact-cmp-vendor-api
**SP Team**: viact-cic-service
**ECMP Team**: viact-hardware-integration
**UI Team**: viact-app

**Slack Channels**:
- #cmp-smart-watch-migration
- #sp-integration
- #ecmp-support
