# Performance Benchmark: ClickHouse vs MySQL for Smart Watch Time-Series Data

**Purpose**: Establish performance baselines và acceptance criteria cho CMP MySQL implementation thay thế ECMP ClickHouse.

**Date**: 2026-03-29
**Status**: 📋 Benchmark Plan (Ready for Testing)

---

## Executive Summary

### Architecture Comparison

| Aspect | ECMP (ClickHouse) | CMP (MySQL) | Impact |
|--------|------------------|-------------|---------|
| **Database** | ClickHouse 8.0+ | MySQL 8.0+ | Storage engine completely different |
| **Storage** | Columnar (compressed) | Row-based | 10-20x storage increase expected |
| **Query model** | OLAP optimized | OLTP optimized | Need careful query design |
| **Indexes** | Sparse index + MergeTree | B-Tree indexes | Different index strategies |
| **Compression** | Built-in columnar compression | InnoDB compression | Different compression ratios |

### Expected Performance Degradation

| Scenario | ClickHouse Baseline | MySQL Target | Acceptable Range | Risk Level |
|----------|-------------------|--------------|------------------|------------|
| Device list (100 devices) | 50-100ms | 100-200ms | <300ms | 🟢 Low |
| Single device latest values | 10-20ms | 20-50ms | <100ms | 🟢 Low |
| Monitoring chart (1 device, 24h) | 200-500ms | 500-1500ms | <2000ms | 🟡 Medium |
| Monitoring chart (1 device, 7d) | 500-1000ms | 1000-3000ms | <5000ms | 🟡 Medium |
| Alert events (100 devices, 24h) | 300-600ms | 600-2000ms | <3000ms | 🟡 Medium |
| Alert events (100 devices, 7d) | 800-1500ms | 1500-5000ms | <8000ms | 🔴 High |
| Aggregations (1M rows) | 800-2000ms | 3000-10000ms | <15000ms | 🔴 High |

**Key Targets**:
- ✅ **Acceptable**: 2-5x slower than ClickHouse
- ⚠️ **Warning**: 5-10x slower (need optimization)
- 🚫 **Blocker**: >10x slower (unacceptable)

---

## Test Data Setup

### Dataset Size (Production-like)

```sql
-- Assumptions based on typical deployment:
-- - 500 smart watches
-- - 1 measurement per minute per device
-- - 10 measurement types per event
-- - 30 days retention

-- Measurements
Total measurements = 500 devices × 60 min/hr × 24 hr/day × 30 days × 10 types
                  = 216,000,000 rows (~216M)

-- Alerts (assume 1% of measurements trigger alerts)
Total alerts = 216M × 0.01 = 2,160,000 rows (~2.2M)

-- Device latest measurements cache
Total cache = 500 devices × 10 measurement types = 5,000 rows
```

### Test Dataset Sizes

| Dataset | Rows | Purpose |
|---------|------|---------|
| **Small** | 100K measurements, 1K alerts, 50 devices | Development testing |
| **Medium** | 10M measurements, 100K alerts, 200 devices | Staging testing |
| **Large** | 100M measurements, 1M alerts, 500 devices | Production simulation |
| **XLarge** | 500M measurements, 5M alerts, 1000 devices | Stress testing |

---

## Benchmark Test Cases

### Test Group 1: Device List Queries

#### TC1.1: Get All Devices (Basic)

**ECMP ClickHouse Query**:
```sql
-- MySQL smart_watches table (latest values cached)
SELECT id, name, company_code, battery, heart_rate, temperature,
       created_at, updated_at
FROM smart_watches
WHERE company_code = 'test_company'
LIMIT 100;
```

**CMP MySQL Query**:
```sql
-- Main query
SELECT d.deviceSn as id, d.deviceName as name, d.siteId as company_code,
       d.createdAt as created_at, d.updatedAt as updated_at,
       d.color, d.type, d.description
FROM smart_monitoring_devices d
WHERE d.siteId = 'test_company'
LIMIT 100;

-- Subquery for latest measurements (N+1 problem potential)
SELECT deviceSn, measurementType, value, observedAt
FROM device_latest_measurements
WHERE deviceSn IN (/* 100 device SNs */);
```

**Expected Results**:
| Dataset | ClickHouse | MySQL (no index) | MySQL (with index) |
|---------|-----------|-----------------|-------------------|
| 100 devices | 30ms | 500ms | 80ms |
| 500 devices | 50ms | 2000ms | 150ms |

**Optimization**:
- Index on `(siteId, deviceSn)`
- Consider JOIN instead of N+1 queries
- Cache in application layer

---

#### TC1.2: Get Devices with Latest Measurements (Complex)

**ECMP ClickHouse Query**:
```sql
-- Combines MySQL + ClickHouse data
-- Step 1: Get devices from MySQL
-- Step 2: Get latest measurements from ClickHouse
SELECT * FROM smart_watch_events
WHERE sn IN (...)
  AND timestamp = (
    SELECT MAX(timestamp)
    FROM smart_watch_events e2
    WHERE e2.sn = smart_watch_events.sn
  )
LIMIT 100;
```

**CMP MySQL Query**:
```sql
-- Join devices + latest measurements
SELECT d.deviceSn as id, d.deviceName as name,
       m.measurementType, m.value, m.observedAt
FROM smart_monitoring_devices d
LEFT JOIN device_latest_measurements m
  ON d.deviceSn = m.deviceSn
WHERE d.siteId = 'test_company'
  AND m.measurementType IN ('heartRate', 'temperature', 'battery',
                            'bloodOxygen', 'stepCount')
LIMIT 500;
```

**Expected Results**:
| Dataset | ClickHouse | MySQL (optimized) | Target |
|---------|-----------|------------------|--------|
| 100 devices | 100ms | 200ms | <300ms ✅ |
| 500 devices | 200ms | 500ms | <800ms ✅ |

**Critical Indexes**:
```sql
CREATE INDEX idx_latest_lookup
ON device_latest_measurements(deviceSn, measurementType);
```

---

### Test Group 2: Monitoring Charts (Time-Series Queries)

#### TC2.1: Single Device, 24 Hours, 5 Metrics

**ECMP ClickHouse Query**:
```sql
SELECT
  timestamp,
  heart_rate,
  temperature,
  battery,
  blood_oxygen,
  step_count
FROM smart_watch_events
WHERE sn = 'SW001'
  AND timestamp >= NOW() - INTERVAL 24 HOUR
  AND timestamp <= NOW()
ORDER BY timestamp ASC;

-- Result: ~1440 rows (1 per minute × 24 hours)
```

**CMP MySQL Query**:
```sql
SELECT
  observedAt as timestamp,
  measurementType,
  CAST(value AS DECIMAL(10,2)) as value
FROM smart_monitoring_device_measurements
WHERE deviceSn = 'SW001'
  AND observedAt >= NOW() - INTERVAL 24 HOUR
  AND observedAt <= NOW()
  AND measurementType IN ('heartRate', 'temperature', 'battery',
                          'bloodOxygen', 'stepCount')
ORDER BY observedAt ASC;

-- Result: ~7200 rows (1440 × 5 metrics)
-- Need to pivot in application
```

**Expected Results**:
| Rows Returned | ClickHouse | MySQL (no index) | MySQL (with index) | Target |
|---------------|-----------|-----------------|-------------------|--------|
| 1,440 (CH) / 7,200 (MySQL) | 150ms | 5000ms | 400ms | <1000ms ✅ |

**Critical Index**:
```sql
CREATE INDEX idx_measurements_timeseries
ON smart_monitoring_device_measurements(deviceSn, observedAt DESC, measurementType);
```

**Query Plan Expected**:
```
Using index idx_measurements_timeseries
key_len: 260 + 8 + 100 = 368 bytes
rows: ~7200
Extra: Using where; Using index
```

---

#### TC2.2: Single Device, 7 Days, 5 Metrics

**Dataset**: 10,080 measurements per metric (1 per min × 7 days) = **50,400 total rows**

**Expected Results**:
| Database | Query Time | Rows Scanned | Index Used |
|----------|-----------|--------------|------------|
| ClickHouse | 500ms | 10K | MergeTree sparse index |
| MySQL (no index) | 30s+ | 500K+ | ❌ Full table scan |
| MySQL (with index) | 2000ms | 50K | ✅ idx_measurements_timeseries |

**Optimization Strategy**:
1. Use covering index (avoid table lookup)
2. Consider downsampling (1-minute → 5-minute aggregation for 7d)
3. Pre-aggregate to hourly summary table

**Alternative: Summary Table**
```sql
-- Query hourly summary instead of raw data
SELECT hour, measurementType, avg_value, min_value, max_value
FROM smart_monitoring_device_measurements_hourly
WHERE deviceSn = 'SW001'
  AND hour >= NOW() - INTERVAL 7 DAY
  AND measurementType IN (...)
ORDER BY hour ASC;

-- Result: 168 rows (24 hours × 7 days) per metric = 840 total
-- Expected: 100-300ms (vs 2000ms for raw data)
```

---

#### TC2.3: Multi-Device Aggregation (100 devices, 24h)

**Use Case**: Dashboard showing average heart rate across all devices

**ECMP ClickHouse Query**:
```sql
SELECT
  toStartOfHour(timestamp) as hour,
  AVG(heart_rate) as avg_hr,
  MIN(heart_rate) as min_hr,
  MAX(heart_rate) as max_hr,
  COUNT(*) as count
FROM smart_watch_events
WHERE company_code = 'test_company'
  AND timestamp >= NOW() - INTERVAL 24 HOUR
  AND heart_rate > 0
GROUP BY hour
ORDER BY hour;

-- Scans: ~144K rows (100 devices × 1440 minutes)
-- Result: 24 rows (1 per hour)
```

**CMP MySQL Query**:
```sql
SELECT
  DATE_FORMAT(observedAt, '%Y-%m-%d %H:00:00') as hour,
  AVG(CAST(value AS DECIMAL(10,2))) as avg_hr,
  MIN(CAST(value AS DECIMAL(10,2))) as min_hr,
  MAX(CAST(value AS DECIMAL(10,2))) as max_hr,
  COUNT(*) as count
FROM smart_monitoring_device_measurements m
JOIN smart_monitoring_devices d ON m.deviceSn = d.deviceSn
WHERE d.siteId = 'test_company'
  AND m.measurementType = 'heartRate'
  AND m.observedAt >= NOW() - INTERVAL 24 HOUR
  AND CAST(m.value AS DECIMAL(10,2)) > 0
GROUP BY hour
ORDER BY hour;

-- Scans: ~144K rows
-- Result: 24 rows
```

**Expected Results**:
| Dataset | ClickHouse | MySQL (optimized) | Acceptable? |
|---------|-----------|------------------|-------------|
| 100 devices, 24h | 800ms | 3000ms | ✅ 3.75x |
| 500 devices, 24h | 2000ms | 12000ms | ⚠️ 6x (borderline) |

**Critical Optimization**:
```sql
-- Composite index for aggregations
CREATE INDEX idx_measurements_site_aggregate
ON smart_monitoring_device_measurements(siteId, measurementType, observedAt);

-- Or denormalize siteId into measurements table
ALTER TABLE smart_monitoring_device_measurements
ADD COLUMN siteId VARCHAR(255),
ADD INDEX idx_site_time_type(siteId, observedAt, measurementType);
```

---

### Test Group 3: Alert Queries

#### TC3.1: Recent Alerts (Single Device, 24h)

**ECMP ClickHouse Query**:
```sql
SELECT
  id,
  sn,
  timestamp,
  trigger_time,
  event_types, -- Array
  latitude,
  longitude,
  heart_rate,
  temperature
FROM smart_watch_alert_events
WHERE sn = 'SW001'
  AND timestamp >= NOW() - INTERVAL 24 HOUR
ORDER BY timestamp DESC
LIMIT 100;
```

**CMP MySQL Query**:
```sql
SELECT
  a.id,
  a.deviceSn as sn,
  a.timestamp,
  a.alertType as event_type,
  a.severity,
  a.message,
  a.metadata -- JSON with latitude, longitude, sensor values
FROM smart_monitoring_device_alerts a
WHERE a.deviceSn = 'SW001'
  AND a.timestamp >= NOW() - INTERVAL 24 HOUR
ORDER BY a.timestamp DESC
LIMIT 100;

-- Note: ClickHouse returns 1 row with array of event_types
--       MySQL returns N rows (1 per alert type)
```

**Expected Results**:
| Alerts Count | ClickHouse | MySQL (with index) | Target |
|--------------|-----------|-------------------|--------|
| 10 alerts | 20ms | 30ms | <100ms ✅ |
| 100 alerts | 50ms | 80ms | <200ms ✅ |

**Index**:
```sql
CREATE INDEX idx_alerts_device_time
ON smart_monitoring_device_alerts(deviceSn, timestamp DESC);
```

---

#### TC3.2: Company-wide Alerts (100 devices, 7 days)

**ECMP ClickHouse Query**:
```sql
SELECT
  DATE(timestamp) as date,
  arrayJoin(event_types) as event_type,
  COUNT(*) as count
FROM smart_watch_alert_events
WHERE company_code = 'test_company'
  AND timestamp >= NOW() - INTERVAL 7 DAY
GROUP BY date, event_type
ORDER BY date, count DESC;
```

**CMP MySQL Query**:
```sql
SELECT
  DATE(a.timestamp) as date,
  a.alertType as event_type,
  COUNT(*) as count
FROM smart_monitoring_device_alerts a
JOIN smart_monitoring_devices d ON a.deviceSn = d.deviceSn
WHERE d.siteId = 'test_company'
  AND a.timestamp >= NOW() - INTERVAL 7 DAY
GROUP BY date, event_type
ORDER BY date, count DESC;

-- Alternative: Denormalize siteId
SELECT
  DATE(timestamp) as date,
  alertType,
  COUNT(*) as count
FROM smart_monitoring_device_alerts
WHERE siteId = 'test_company'  -- If denormalized
  AND timestamp >= NOW() - INTERVAL 7 DAY
GROUP BY date, alertType
ORDER BY date, count DESC;
```

**Expected Results**:
| Alerts Count | ClickHouse | MySQL (join) | MySQL (denormalized) | Target |
|--------------|-----------|--------------|---------------------|--------|
| 1,000 alerts | 200ms | 1500ms | 600ms | <2000ms ✅ |
| 10,000 alerts | 800ms | 8000ms | 2500ms | <5000ms ⚠️ |

**Recommendation**: **Denormalize `siteId`** into `smart_monitoring_device_alerts` table

```sql
ALTER TABLE smart_monitoring_device_alerts
ADD COLUMN siteId VARCHAR(255),
ADD INDEX idx_site_time_type(siteId, timestamp DESC, alertType);

-- Trigger to auto-populate on insert
CREATE TRIGGER trg_alert_site_id BEFORE INSERT ON smart_monitoring_device_alerts
FOR EACH ROW
BEGIN
  SET NEW.siteId = (SELECT siteId FROM smart_monitoring_devices WHERE deviceSn = NEW.deviceSn);
END;
```

---

## Storage Benchmarks

### Database Size Comparison

**Test Dataset**: 30 days, 500 devices, 10 measurement types

| Component | ClickHouse | MySQL (InnoDB) | Ratio |
|-----------|-----------|---------------|-------|
| Raw measurements (216M rows) | 12 GB | 180 GB | 15x |
| Compressed measurements | 3 GB (ZSTD) | 90 GB (compressed) | 30x |
| Alerts (2.2M rows) | 500 MB | 5 GB | 10x |
| Indexes | 200 MB | 15 GB | 75x |
| **Total** | **~4 GB** | **~110 GB** | **27.5x** |

**Disk I/O**:
| Operation | ClickHouse | MySQL |
|-----------|-----------|-------|
| Sequential read (1M rows) | 200 MB/s | 80 MB/s |
| Random read (1K rows) | 50 MB/s | 120 MB/s |
| Insert throughput | 1M rows/s | 50K rows/s |

**Mitigation for CMP**:
1. ✅ **Data retention**: Delete measurements older than 90 days
2. ✅ **Partitioning**: Monthly partitions for easy archival
3. ✅ **Archival**: Move old data to S3/cold storage
4. ⚠️ **Budget**: Plan for ~25x storage increase

---

## Index Performance Analysis

### Recommended Indexes for CMP

```sql
-- 1. CRITICAL: Time-series queries (most important)
CREATE INDEX idx_measurements_timeseries
ON smart_monitoring_device_measurements(deviceSn, observedAt DESC, measurementType)
COMMENT 'Primary index for device monitoring charts';

-- 2. Latest value lookups
CREATE INDEX idx_latest_measurements
ON device_latest_measurements(deviceSn, measurementType)
COMMENT 'Fast lookup for latest values';

-- 3. Site-wide aggregations (denormalized)
ALTER TABLE smart_monitoring_device_measurements
ADD COLUMN siteId VARCHAR(255);

CREATE INDEX idx_measurements_site
ON smart_monitoring_device_measurements(siteId, measurementType, observedAt DESC)
COMMENT 'Site-wide analytics and dashboards';

-- 4. Alert device queries
CREATE INDEX idx_alerts_device
ON smart_monitoring_device_alerts(deviceSn, timestamp DESC);

-- 5. Alert site queries (denormalized)
ALTER TABLE smart_monitoring_device_alerts
ADD COLUMN siteId VARCHAR(255);

CREATE INDEX idx_alerts_site
ON smart_monitoring_device_alerts(siteId, timestamp DESC, alertType);
```

### Index Size Impact

| Index | Rows | Size | Build Time | Maintenance Cost |
|-------|------|------|-----------|------------------|
| idx_measurements_timeseries | 216M | 12 GB | 30 min | High |
| idx_latest_measurements | 5K | 1 MB | 1 sec | Low |
| idx_measurements_site | 216M | 14 GB | 40 min | High |
| idx_alerts_device | 2.2M | 200 MB | 2 min | Medium |
| idx_alerts_site | 2.2M | 250 MB | 3 min | Medium |

**Total Index Size**: ~26 GB (for 30 days data)

---

## Performance Testing Checklist

### Pre-Test Setup

- [ ] Load test dataset (small/medium/large)
- [ ] Create all critical indexes
- [ ] Run `ANALYZE TABLE` on all tables
- [ ] Warm up query cache (`SELECT COUNT(*) FROM ...`)
- [ ] Set MySQL config:
  ```ini
  innodb_buffer_pool_size = 16G  # 70% of RAM
  innodb_flush_log_at_trx_commit = 2
  innodb_log_file_size = 512M
  ```

### Test Execution

- [ ] Run each test case 5 times (discard first run - cold cache)
- [ ] Record min, max, avg, p95 latency
- [ ] Use `EXPLAIN` to verify index usage
- [ ] Monitor slow query log
- [ ] Check `SHOW PROFILE` for bottlenecks

### Pass/Fail Criteria

| Test Group | Acceptable | Warning | Blocker |
|-----------|-----------|---------|---------|
| Device list | <300ms | 300-1000ms | >1000ms |
| Single device chart (24h) | <1000ms | 1000-3000ms | >3000ms |
| Single device chart (7d) | <3000ms | 3000-8000ms | >8000ms |
| Multi-device aggregation | <5000ms | 5000-15000ms | >15000ms |
| Alert queries | <2000ms | 2000-5000ms | >5000ms |

---

## Optimization Techniques

### 1. Query Optimization

#### Bad: N+1 Queries
```typescript
// Anti-pattern
const devices = await getDevices(); // 1 query
for (const device of devices) {
  const latest = await getLatestMeasurements(device.sn); // N queries
}
// Total: 1 + N queries (100ms + 100 × 10ms = 1100ms)
```

#### Good: Single JOIN
```typescript
// Optimized
const devicesWithMeasurements = await query(`
  SELECT d.*, m.measurementType, m.value, m.observedAt
  FROM smart_monitoring_devices d
  LEFT JOIN device_latest_measurements m ON d.deviceSn = m.deviceSn
  WHERE d.siteId = ?
`);
// Total: 1 query (150ms)
```

---

### 2. Denormalization Strategy

**Problem**: Frequent JOINs slow down queries

**Solution**: Denormalize `siteId` into child tables

```sql
-- Add siteId to measurements (avoid JOIN with devices)
ALTER TABLE smart_monitoring_device_measurements
ADD COLUMN siteId VARCHAR(255);

-- Backfill
UPDATE smart_monitoring_device_measurements m
JOIN smart_monitoring_devices d ON m.deviceSn = d.deviceSn
SET m.siteId = d.siteId;

-- Trigger for future inserts
CREATE TRIGGER trg_measurement_site BEFORE INSERT ON smart_monitoring_device_measurements
FOR EACH ROW
BEGIN
  SET NEW.siteId = (SELECT siteId FROM smart_monitoring_devices WHERE deviceSn = NEW.deviceSn);
END;
```

**Impact**: 3-5x faster for site-wide queries

---

### 3. Partitioning for Large Datasets

```sql
-- Partition measurements by month
ALTER TABLE smart_monitoring_device_measurements
PARTITION BY RANGE (YEAR(observedAt) * 100 + MONTH(observedAt)) (
  PARTITION p202401 VALUES LESS THAN (202402),
  PARTITION p202402 VALUES LESS THAN (202403),
  PARTITION p202403 VALUES LESS THAN (202404),
  PARTITION p202404 VALUES LESS THAN (202405)
);

-- Auto-create partitions (monthly cron job)
ALTER TABLE smart_monitoring_device_measurements
ADD PARTITION (PARTITION p202405 VALUES LESS THAN (202406));

-- Drop old partitions (retention policy)
ALTER TABLE smart_monitoring_device_measurements
DROP PARTITION p202401;
```

**Benefits**:
- Query prunes irrelevant partitions (faster)
- Easy data archival (drop partition vs DELETE)
- Better index performance (smaller indexes per partition)

---

### 4. Summary Tables (Pre-aggregation)

```sql
-- Create hourly summary
CREATE TABLE smart_monitoring_device_measurements_hourly (
  deviceSn VARCHAR(255) NOT NULL,
  siteId VARCHAR(255) NOT NULL,
  hour DATETIME NOT NULL,
  measurementType VARCHAR(100) NOT NULL,
  avg_value DECIMAL(10, 2),
  min_value DECIMAL(10, 2),
  max_value DECIMAL(10, 2),
  count INT,
  PRIMARY KEY (deviceSn, hour, measurementType),
  INDEX idx_site_hour (siteId, hour, measurementType)
);

-- Populate hourly (cron job every hour)
INSERT INTO smart_monitoring_device_measurements_hourly
SELECT
  deviceSn,
  siteId,
  DATE_FORMAT(observedAt, '%Y-%m-%d %H:00:00') as hour,
  measurementType,
  AVG(CAST(value AS DECIMAL(10,2))),
  MIN(CAST(value AS DECIMAL(10,2))),
  MAX(CAST(value AS DECIMAL(10,2))),
  COUNT(*)
FROM smart_monitoring_device_measurements
WHERE observedAt >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
  AND observedAt < NOW()
GROUP BY deviceSn, siteId, hour, measurementType;
```

**Usage**: Query hourly summary for 7d/30d charts (100x faster)

---

## Acceptance Criteria

### Functional Requirements

- [ ] All ECMP UI APIs return correct data
- [ ] Response structure matches ECMP exactly
- [ ] Data consistency between ECMP ClickHouse and CMP MySQL (during transition)

### Performance Requirements

| Metric | Target | Must Not Exceed |
|--------|--------|----------------|
| P95 latency for device list | <300ms | 500ms |
| P95 latency for 24h chart | <1000ms | 2000ms |
| P95 latency for 7d chart | <3000ms | 5000ms |
| P95 latency for alerts | <2000ms | 3000ms |
| Database size (30 days) | <150 GB | 200 GB |
| Index build time (full rebuild) | <1 hour | 2 hours |

### Scalability Requirements

- [ ] Support 1000 devices
- [ ] Support 10M measurements/day ingestion
- [ ] Support 100K alerts/day
- [ ] Maintain performance with 90 days retention

---

## Monitoring & Alerting

### Key Metrics to Track

```sql
-- Query performance (slow query log)
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;  -- Log queries >2s

-- Table size growth
SELECT
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb,
  table_rows
FROM information_schema.TABLES
WHERE table_schema = 'cmp_db'
  AND table_name LIKE 'smart_monitoring%'
ORDER BY (data_length + index_length) DESC;

-- Index usage
SELECT
  table_name,
  index_name,
  cardinality,
  ROUND(stat_value * @@innodb_page_size / 1024 / 1024, 2) as size_mb
FROM mysql.innodb_index_stats
WHERE database_name = 'cmp_db'
ORDER BY stat_value DESC;
```

### Alerts

| Alert | Threshold | Action |
|-------|-----------|--------|
| Query latency P95 | >3s | Investigate slow queries, check indexes |
| Database size | >150GB | Run retention cleanup, check partitions |
| Disk I/O wait | >50% | Scale storage IOPS, optimize queries |
| Index fragmentation | >30% | Run `OPTIMIZE TABLE` |

---

## Test Results Template

### Test Run Information

- **Date**: YYYY-MM-DD
- **Tester**: [Name]
- **Dataset**: Small / Medium / Large / XLarge
- **MySQL Version**: 8.0.x
- **Server Specs**: CPU / RAM / Disk

### Results Table

| Test Case | ClickHouse | MySQL | Ratio | Status |
|-----------|-----------|-------|-------|--------|
| TC1.1 Device List (100) | 30ms | 80ms | 2.67x | ✅ PASS |
| TC1.2 Devices + Measurements | 100ms | 200ms | 2x | ✅ PASS |
| TC2.1 Chart 24h | 150ms | 400ms | 2.67x | ✅ PASS |
| TC2.2 Chart 7d | 500ms | 2000ms | 4x | ⚠️ WARNING |
| TC2.3 Aggregation 100 devices | 800ms | 3000ms | 3.75x | ✅ PASS |
| TC3.1 Alerts 24h | 20ms | 30ms | 1.5x | ✅ PASS |
| TC3.2 Alerts 7d | 200ms | 600ms | 3x | ✅ PASS |

### Overall Assessment

- ✅ **PASS**: Performance acceptable for production
- ⚠️ **WARNING**: Some queries need optimization
- 🚫 **FAIL**: Unacceptable performance, requires major changes

### Recommendations

1. [List optimization recommendations]
2. [Indexes to add/modify]
3. [Queries to refactor]
4. [Infrastructure changes needed]

---

## Next Steps

1. [ ] Set up test environment with production-like dataset
2. [ ] Run small dataset benchmarks (100K rows)
3. [ ] Optimize based on results
4. [ ] Run medium dataset benchmarks (10M rows)
5. [ ] Run large dataset benchmarks (100M rows)
6. [ ] Document final performance characteristics
7. [ ] Get stakeholder approval for go-live

---

**Document Version**: 1.0
**Last Updated**: 2026-03-29
**Owner**: Backend Team
**Reviewers**: [ ]
**Approved**: [ ]
