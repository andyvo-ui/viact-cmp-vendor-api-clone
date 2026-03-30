# Query Strategy cho Smart Watch APIs

## Problem: Làm sao filter chỉ Smart Watch devices?

CMP có nhiều loại devices:
- `SM.CIC_SW_010` - Smart Watch ✅
- `TC.CRANE_001` - Tower Crane ❌
- `AM.AI_005` - AI Monitoring ❌
- `MP.PLANT_002` - Mobile Plant ❌

Table `smart_monitoring_devices` **không có** column `category4S`, chỉ có thể phân biệt qua **prefix của deviceSn**.

---

## Solution 1: Query với LIKE 'SM.%' (Recommended)

### Approach
Filter devices bằng SQL LIKE pattern matching prefix.

### Implementation

```typescript
// GET /api/smart-watch - List all smart watches
async getSmartWatches(company_code: string) {
  const devices = await this.deviceService.findAll({
    where: {
      siteId: company_code,
      deviceSn: {
        [Op.like]: 'SM.%',  // ✅ Filter only smart watches
      },
    },
    include: [
      {
        model: DeviceLatestMeasurement,
        as: 'latestMeasurements',
        required: false,
      },
    ],
  });

  // Transform & strip prefix
  return devices.map(d => this.transformToISmartWatch(d));
}
```

### Pros
- ✅ Simple query
- ✅ Dùng index trên `deviceSn`
- ✅ Relation tự động work (cùng deviceSn)

### Cons
- ⚠️ Nếu có 100k devices, scan nhiều rows (but index helps)

---

## Solution 2: Query by deviceSn list (Nếu có text_search)

### Approach
Khi user search by name/sn, query theo deviceSn list cụ thể.

### Implementation

```typescript
// GET /api/smart-watch?text_search=CIC_SW
async getSmartWatches(company_code: string, text_search?: string) {
  const whereClause: any = {
    siteId: company_code,
    deviceSn: {
      [Op.like]: 'SM.%',
    },
  };

  if (text_search) {
    // Search trong cả deviceSn và deviceName
    whereClause[Op.and] = [
      {
        [Op.or]: [
          // Strip prefix để search
          { deviceSn: { [Op.like]: `SM.%${text_search}%` } },
          { deviceName: { [Op.like]: `%${text_search}%` } },
        ],
      },
    ];
  }

  const devices = await this.deviceService.findAll({
    where: whereClause,
    include: ['latestMeasurements'],
  });

  return devices.map(d => this.transformToISmartWatch(d));
}
```

---

## Solution 3: Add category4S column (Future Enhancement)

### Approach
Add `category4S` column để query directly.

### Migration
```sql
ALTER TABLE cic_cmp_smart_monitoring_devices
  ADD COLUMN category4S VARCHAR(100) NULL COMMENT 'Category 4S type',
  ADD INDEX idx_category4s (category4S);

-- Backfill data
UPDATE cic_cmp_smart_monitoring_devices
SET category4S = 'smart-monitoring-device'
WHERE deviceSn LIKE 'SM.%';
```

### Query
```typescript
const devices = await this.deviceService.findAll({
  where: {
    siteId: company_code,
    category4S: 'smart-monitoring-device',
  },
});
```

### Pros
- ✅ Explicit filter
- ✅ Fast query với index

### Cons
- ❌ Cần migration
- ❌ SP phải push category4S (breaking change)

---

## Query Patterns cho Từng API

### API 1: GET /api/smart-watch (List)

**ECMP Request**: `GET /api/smart-watch?company_code=XPC`

**Query**:
```sql
SELECT d.*, m.*
FROM cic_cmp_smart_monitoring_devices d
LEFT JOIN cic_cmp_device_latest_measurements m
  ON d.deviceSn = m.deviceSn
WHERE d.siteId = 'XPC'
  AND d.deviceSn LIKE 'SM.%'
```

**Sequelize**:
```typescript
const devices = await SmartMonitoringDevice.findAll({
  where: {
    siteId: 'XPC',
    deviceSn: { [Op.like]: 'SM.%' },
  },
  include: [{
    model: DeviceLatestMeasurement,
    as: 'latestMeasurements',
    required: false,
  }],
});
```

---

### API 2: GET /api/smart-watch/:id (Get by ID)

**ECMP Request**: `GET /api/smart-watch/CIC_SW_010`

**Query**:
```sql
SELECT d.*, m.*
FROM cic_cmp_smart_monitoring_devices d
LEFT JOIN cic_cmp_device_latest_measurements m
  ON d.deviceSn = m.deviceSn
WHERE d.deviceSn = 'SM.CIC_SW_010'
  AND d.siteId = 'XPC'
```

**Sequelize**:
```typescript
const fullDeviceSn = addDeviceSnPrefix(id, 'SM'); // "SM.CIC_SW_010"

const device = await SmartMonitoringDevice.findOne({
  where: {
    deviceSn: fullDeviceSn,
    siteId: company_code,
  },
  include: [{
    model: DeviceLatestMeasurement,
    as: 'latestMeasurements',
    required: false,
  }],
});
```

---

### API 3: GET /api/smart-watch/charts/alert-events

**ECMP Request**: `GET /api/smart-watch/charts/alert-events?from=2024-01-01&to=2024-01-31`

**Query** (2 steps):

**Step 1**: Get alerts (chỉ smart watches)
```sql
SELECT *
FROM cic_cmp_smart_monitoring_device_alerts
WHERE siteId = 'XPC'
  AND timestamp BETWEEN '2024-01-01' AND '2024-01-31'
  AND deviceSn LIKE 'SM.%'  -- ✅ Filter smart watches only
ORDER BY timestamp DESC
LIMIT 1000
```

**Step 2**: Get device names (batch query)
```sql
SELECT deviceSn, deviceName
FROM cic_cmp_smart_monitoring_devices
WHERE deviceSn IN ('SM.CIC_SW_010', 'SM.CIC_SW_020', ...)
```

**Sequelize**:
```typescript
// Step 1: Query alerts
const alerts = await SmartMonitoringDeviceAlert.findAll({
  where: {
    siteId: company_code,
    timestamp: { [Op.between]: [from, to] },
    deviceSn: { [Op.like]: 'SM.%' },  // ✅ Filter
  },
  order: [['timestamp', 'DESC']],
  limit: 1000,
});

// Step 2: Get device names (avoid N+1)
const deviceSns = [...new Set(alerts.map(a => a.deviceSn))];
const devices = await SmartMonitoringDevice.findAll({
  where: { deviceSn: { [Op.in]: deviceSns } },
  attributes: ['deviceSn', 'deviceName'],
});

const deviceNameMap = new Map(
  devices.map(d => [d.deviceSn, d.deviceName])
);

// Transform
return alerts.map(alert => ({
  id: alert.id.toString(),
  sn: stripDeviceSnPrefix(alert.deviceSn),  // Strip prefix
  name: deviceNameMap.get(alert.deviceSn) || '',
  event: alert.alertType,
  timestamp: alert.timestamp.toISOString(),
  // ...
}));
```

---

### API 4: GET /api/smart-watch/charts/alert-event-stats

**Query** (aggregation):
```sql
SELECT
  DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00') as timestamp,
  alertType as event_type,
  COUNT(*) as count
FROM cic_cmp_smart_monitoring_device_alerts
WHERE siteId = 'XPC'
  AND timestamp BETWEEN '2024-01-01' AND '2024-01-31'
  AND deviceSn LIKE 'SM.%'  -- ✅ Filter smart watches
GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00'), alertType
ORDER BY timestamp
```

---

### API 5: GET /api/smart-watch/charts/device-monitoring

**ECMP Request**: `GET /api/smart-watch/charts/device-monitoring?id=CIC_SW_010&from=...&to=...`

**Query**:
```sql
SELECT *
FROM cic_cmp_smart_monitoring_device_measurements
WHERE deviceSn = 'SM.CIC_SW_010'
  AND observedAt BETWEEN '2024-01-01' AND '2024-01-02'
  AND measurementType IN ('heartRate', 'temperature', ...)
ORDER BY observedAt ASC
```

**Sequelize**:
```typescript
const fullDeviceSn = addDeviceSnPrefix(id, 'SM');

const measurements = await SmartMonitoringDeviceMeasurement.findAll({
  where: {
    deviceSn: fullDeviceSn,
    observedAt: { [Op.between]: [from, to] },
    measurementType: {
      [Op.in]: ['heartRate', 'temperature', 'battery', 'location'],
    },
  },
  order: [['observedAt', 'ASC']],
});
```

---

## Performance Considerations

### Index Requirements

```sql
-- Device queries
CREATE INDEX idx_devices_site_prefix
ON cic_cmp_smart_monitoring_devices(siteId, deviceSn);

-- Alert queries (critical!)
CREATE INDEX idx_alerts_site_time_prefix
ON cic_cmp_smart_monitoring_device_alerts(siteId, timestamp DESC, deviceSn);

-- Measurement queries
CREATE INDEX idx_measurements_device_time
ON cic_cmp_smart_monitoring_device_measurements(deviceSn, observedAt DESC, measurementType);
```

### Query Performance

**Test với 100k devices (10k smart watches)**:

```sql
-- With LIKE 'SM.%' + index
EXPLAIN SELECT * FROM cic_cmp_smart_monitoring_devices
WHERE siteId = 'XPC' AND deviceSn LIKE 'SM.%';
-- Result: Using index (range scan), ~50-100ms
```

**Optimization**: Index on `(siteId, deviceSn)` supports prefix matching.

---

## Text Search Strategy

### Challenge
ECMP sends `text_search` without prefix:
- User types: `"CIC_SW_010"`
- But DB has: `"SM.CIC_SW_010"`

### Solution

```typescript
if (text_search) {
  whereClause[Op.or] = [
    // Search in deviceSn (with prefix)
    { deviceSn: { [Op.like]: `SM.%${text_search}%` } },
    // Search in deviceName (no prefix issue)
    { deviceName: { [Op.like]: `%${text_search}%` } },
  ];
}
```

**Query**:
```sql
WHERE siteId = 'XPC'
  AND deviceSn LIKE 'SM.%'
  AND (
    deviceSn LIKE 'SM.%CIC_SW%'
    OR deviceName LIKE '%CIC_SW%'
  )
```

---

## Recommended Approach

**Use Solution 1** (LIKE 'SM.%'):
- ✅ Simple implementation
- ✅ Works với existing schema
- ✅ Performance acceptable với indexes
- ✅ Relations work automatically

**Update in Future** (Solution 3):
- Add `category4S` column when có time
- Migrate existing data
- Update SP push API

---

## Critical Notes

1. **Always filter by prefix**: `deviceSn LIKE 'SM.%'`
2. **Always strip prefix in response**: `stripDeviceSnPrefix(device.deviceSn)`
3. **Always add prefix for input**: `addDeviceSnPrefix(id, 'SM')`
4. **Batch queries to avoid N+1**: Load device names in one query
5. **Use indexes**: Query performance depends on proper indexes

---

**Status**: ✅ Strategy Defined
**Recommendation**: Implement Solution 1, consider Solution 3 for future
