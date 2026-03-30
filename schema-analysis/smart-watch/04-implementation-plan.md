# Implementation Plan: CMP Smart Watch APIs

**Mục tiêu**: Migrate ECMP UI (3 tabs: Events, Smart Watch, Analytics) từ `viact-hardware-integration` sang CMP, giữ nguyên UI code.

**Strategy**: Implement theo priority P0 → P1 → P2 (MVP-first approach)

**Reference**:
- [06-required-apis-for-ui-tabs.md](./06-required-apis-for-ui-tabs.md) — Chi tiết APIs theo từng tab UI
- [03-mapping-gap-analysis.md](./03-mapping-gap-analysis.md) — Field mapping analysis

---

## Quick Summary

### P0 APIs (MVP - 5 APIs) — 3-4 days
Đủ để **tất cả 3 tabs hoạt động cơ bản**:
1. `GET /api/smart-watch` — Device list
2. `GET /api/smart-watch/:id` — Device detail
3. `GET /api/smart-watch/charts/alert-events` — Alert events list
4. `GET /api/smart-watch/charts/alert-event-stats` — Alert statistics (aggregation)
5. `GET /api/smart-watch/charts/device-monitoring` — Time-series monitoring charts

### What UI Can Do với P0:
- ✅ Tab Events: Xem alert events list + bar chart statistics
- ✅ Tab Smart Watch: Xem device list + detail modal + monitoring charts
- ✅ Tab Analytics: Xem tất cả analytics cards (SOS/Fall, Activity, Heat Stress, Zones)

### What's Missing in P0:
- ❌ Groups filter (workaround: show all devices)
- ❌ Location filter (workaround: show all devices)
- ❌ Create/Delete devices (workaround: SP push qua Open API)
- ❌ Device config settings (workaround: hardcode hoặc skip)

---

## Architecture Comparison

### ECMP Current (Hybrid: MySQL + ClickHouse)
```
┌─────────────────────────────────────────┐
│ MySQL (viact-hardware-integration)      │
│  - smart_watches (latest values)        │
│  - groups, settings, messages           │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│ ClickHouse (time-series optimized)      │
│  - smart_watch_events (all sensors)     │
│  - smart_watch_alert_events (alerts)    │
│  ✅ Columnar (fast aggregations)        │
│  ✅ Query 1M rows in ~500ms             │
└─────────────────────────────────────────┘
```

### CMP Target (All MySQL)
```
┌─────────────────────────────────────────┐
│ MySQL (viact-cmp-vendor-api)            │
│  - smart_monitoring_devices             │
│  - smart_monitoring_device_measurements │
│  - smart_monitoring_device_alerts       │
│  - device_latest_measurements (cache)   │
│  ⚠️  Row storage (slower)               │
│  ⚠️  Need critical indexes              │
│  ⚠️  Query 1M rows in ~2-5s (acceptable)│
└─────────────────────────────────────────┘
```

**Performance Strategy**: Compensate với proper indexes + caching + data retention

---

## Phase 0: Database Schema (P0)

### 0.1. Add Columns to `smart_monitoring_devices`

```sql
-- Run on CMP database (table prefix: cic_cmp_*)
ALTER TABLE cic_cmp_smart_monitoring_devices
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

  -- Computed fields (optional - có thể compute runtime)
  ADD COLUMN latest_event VARCHAR(100) NULL COMMENT 'Latest event type',
  ADD COLUMN computed_status VARCHAR(50) NULL COMMENT 'Device status: ACTIVE/IDLE/INACTIVE';
```

**Total**: 13 new columns

---

### 0.2. **CRITICAL** Performance Indexes

**⚠️ REQUIRED** để replace ClickHouse performance:

```sql
-- Measurements: Critical for time-series queries
CREATE INDEX idx_measurements_timeseries
ON cic_cmp_smart_monitoring_device_measurements(deviceSn, observedAt DESC, measurementType);

-- Latest measurements lookup
CREATE INDEX idx_measurements_latest
ON cic_cmp_smart_monitoring_device_measurements(deviceSn, measurementType, observedAt DESC);

-- Alerts: Time-based filtering
CREATE INDEX idx_alerts_device_time
ON cic_cmp_smart_monitoring_device_alerts(deviceSn, timestamp DESC);

-- Alerts: Type filtering (cho Analytics tab)
CREATE INDEX idx_alerts_type_time
ON cic_cmp_smart_monitoring_device_alerts(siteId, alertType, timestamp DESC);

-- Alerts: Aggregation queries
CREATE INDEX idx_alerts_aggregation
ON cic_cmp_smart_monitoring_device_alerts(siteId, timestamp, alertType);

-- Devices: Site + location filter
CREATE INDEX idx_devices_site_location
ON cic_cmp_smart_monitoring_devices(siteId, location_id);
```

**Expected Performance**:
- Without indexes: 10-30s for 1M measurements ❌
- With indexes: 500-2000ms for 1M measurements ✅ (acceptable vs ClickHouse 150-500ms)

---

### 0.3. Update Model

**File**: `src/database/models/smart-monitoring-device.model.ts`

```typescript
// Add new columns
@Column({
  type: DataType.TEXT,
  allowNull: true,
  comment: 'Device description',
})
description?: string;

@Column({
  type: DataType.STRING(50),
  allowNull: true,
  defaultValue: 'blue',
})
color?: string;

@Column({
  type: DataType.STRING(100),
  allowNull: true,
  defaultValue: 'smart_watch',
})
type?: string;

@Column({
  type: DataType.STRING(100),
  allowNull: true,
})
mode?: string;

@Column({
  type: DataType.STRING(255),
  allowNull: true,
})
location_id?: string;

@Column({
  type: DataType.INTEGER,
  allowNull: true,
})
location_timeout?: number;

@Column({
  type: DataType.STRING(20),
  allowNull: true,
  defaultValue: 'minutes',
})
location_timeout_unit?: string;

@Column({
  type: DataType.INTEGER,
  allowNull: true,
  defaultValue: 10,
})
health_event_timeout?: number;

@Column({
  type: DataType.TEXT,
  allowNull: true,
  comment: 'JSON',
})
in_boundary?: string;

@Column({
  type: DataType.TEXT,
  allowNull: true,
  comment: 'JSON array',
})
restricted_zones?: string;

@Column({
  type: DataType.TEXT,
  allowNull: true,
  comment: 'JSON array',
})
safety_zones?: string;

@Column({
  type: DataType.STRING(100),
  allowNull: true,
})
latest_event?: string;

@Column({
  type: DataType.STRING(50),
  allowNull: true,
})
computed_status?: string;
```

---

## Phase 1: P0 APIs (MVP - 5 APIs)

### File Structure

Tạo module mới:
```
src/modules/smart-watch/
├── smart-watch.module.ts
├── smart-watch.controller.ts
├── smart-watch.service.ts
├── dto/
│   ├── create-smart-watch.dto.ts
│   ├── update-smart-watch-config.dto.ts
│   └── smart-watch-query.dto.ts
└── interfaces/
    └── smart-watch.interface.ts
```

---

### API 1: `GET /api/smart-watch` — Device List ⭐

**Controller**: `src/modules/smart-watch/smart-watch.controller.ts`

```typescript
@Controller('api/smart-watch')
export class SmartWatchController {
  constructor(
    private readonly smartWatchService: SmartWatchService,
    private readonly deviceService: SmartMonitoringDeviceService,
    private readonly measurementService: MeasurementService,
    private readonly alertService: AlertService,
  ) {}

  @Get()
  @UseGuards(AuthGuard)
  async getSmartWatches(
    @Request() req,
    @Query('group_ids') group_ids?: string,
    @Query('text_search') text_search?: string,
    @Query('location_id') location_id?: string,
  ) {
    const company_code = req.user.company_code;

    // Build query
    const whereClause: any = { siteId: company_code };

    if (location_id && location_id !== 'all') {
      whereClause.location_id = location_id;
    }

    if (text_search) {
      whereClause[Op.or] = [
        { deviceSn: { [Op.like]: `%${text_search}%` } },
        { deviceName: { [Op.like]: `%${text_search}%` } },
      ];
    }

    // Get devices với latest measurements
    const devices = await this.deviceService.findAll({
      where: whereClause,
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          required: false,
        },
      ],
    });

    // Transform to ISmartWatch[]
    const result = await Promise.all(
      devices.map(d => this.smartWatchService.transformToISmartWatch(d)),
    );

    // Filter by groups (P2 - skip nếu chưa có groups)
    if (group_ids && group_ids !== 'all') {
      const groupIdArray = group_ids.split(',');
      // TODO: Filter by groups when P2 implemented
      // return result.filter(device =>
      //   device.groups.some(g => groupIdArray.includes(g.id))
      // );
    }

    return result;
  }
}
```

---

### API 2: `GET /api/smart-watch/:id` — Device Detail ⭐

```typescript
@Get(':id')
@UseGuards(AuthGuard)
async getSmartWatchById(
  @Request() req,
  @Param('id') id: string,
) {
  const device = await this.deviceService.findOne({
    where: { deviceSn: id, siteId: req.user.company_code },
    include: [
      {
        model: DeviceLatestMeasurement,
        as: 'latestMeasurements',
        required: false,
      },
    ],
  });

  if (!device) {
    throw new NotFoundException('Smart watch not found');
  }

  return this.smartWatchService.transformToISmartWatch(device);
}
```

---

### API 3: `GET /api/smart-watch/charts/alert-events` — Alert Events List ⭐

```typescript
@Get('charts/alert-events')
@UseGuards(AuthGuard)
async getAlertEvents(
  @Request() req,
  @Query('from') from: string,
  @Query('to') to: string,
  @Query('event_types') event_types?: string,
  @Query('text_search') text_search?: string,
) {
  const company_code = req.user.company_code;

  // Build where clause
  const whereClause: any = {
    siteId: company_code,
    timestamp: {
      [Op.between]: [new Date(from), new Date(to)],
    },
  };

  if (event_types) {
    whereClause.alertType = {
      [Op.in]: event_types.split(','),
    };
  }

  // Query alerts
  const alerts = await this.alertService.findAll({
    where: whereClause,
    order: [['timestamp', 'DESC']],
    limit: 1000, // Add pagination in production
  });

  // Get device names (efficient batch query)
  const deviceSns = [...new Set(alerts.map(a => a.deviceSn))];
  const devices = await this.deviceService.findAll({
    where: { deviceSn: { [Op.in]: deviceSns } },
    attributes: ['deviceSn', 'deviceName'],
  });
  const deviceNameMap = new Map(
    devices.map(d => [d.deviceSn, d.deviceName]),
  );

  // Transform to ISmartWatchEvent[]
  let result = alerts.map(alert => {
    const metadata = this.parseJSON(alert.metadata, {});
    return {
      id: alert.id.toString(),
      sn: alert.deviceSn,
      name: deviceNameMap.get(alert.deviceSn) || '',
      event: alert.alertType,
      timestamp: alert.timestamp.toISOString(),
      latitude: metadata.latitude || 0,
      longitude: metadata.longitude || 0,
      heart_rate: metadata.heart_rate,
      temperature: metadata.temperature,
      battery: metadata.battery,
      blood_oxygen: metadata.blood_oxygen,
      // ... other sensor values from metadata
    };
  });

  // Filter by text_search
  if (text_search) {
    const searchLower = text_search.toLowerCase();
    result = result.filter(
      a =>
        a.sn.toLowerCase().includes(searchLower) ||
        a.name.toLowerCase().includes(searchLower),
    );
  }

  return result;
}
```

---

### API 4: `GET /api/smart-watch/charts/alert-event-stats` — Alert Statistics ⭐

```typescript
@Get('charts/alert-event-stats')
@UseGuards(AuthGuard)
async getAlertEventStats(
  @Request() req,
  @Query('from') from: string,
  @Query('to') to: string,
  @Query('timezone') timezone: string = 'UTC',
) {
  const company_code = req.user.company_code;
  const fromDate = new Date(from);
  const toDate = new Date(to);

  // Determine bucket size (hourly vs daily)
  const diffHours = (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60);
  const is24h = diffHours <= 24;

  // Raw SQL for efficient aggregation
  const query = is24h
    ? `
      SELECT
        DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00') as timestamp,
        alertType as event_type,
        COUNT(*) as count
      FROM cic_cmp_smart_monitoring_device_alerts
      WHERE siteId = :siteId
        AND timestamp BETWEEN :from AND :to
      GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00'), alertType
      ORDER BY timestamp
    `
    : `
      SELECT
        DATE_FORMAT(timestamp, '%Y-%m-%d') as timestamp,
        alertType as event_type,
        COUNT(*) as count
      FROM cic_cmp_smart_monitoring_device_alerts
      WHERE siteId = :siteId
        AND timestamp BETWEEN :from AND :to
      GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d'), alertType
      ORDER BY timestamp
    `;

  const results = await this.alertService.query(query, {
    replacements: {
      siteId: company_code,
      from: fromDate,
      to: toDate,
    },
  });

  return results;
}
```

---

### API 5: `GET /api/smart-watch/charts/device-monitoring` — Time-Series Charts ⭐

```typescript
@Get('charts/device-monitoring')
@UseGuards(AuthGuard)
async getDeviceMonitoring(
  @Query('id') id: string,
  @Query('from') from: string,
  @Query('to') to: string,
  @Query('minutes') minutes: number = 1,
) {
  // Query measurements
  const measurements = await this.measurementService.findAll({
    where: {
      deviceSn: id,
      observedAt: {
        [Op.between]: [new Date(from), new Date(to)],
      },
      measurementType: {
        [Op.in]: [
          'heartRate',
          'temperature',
          'bloodOxygen',
          'systolic',
          'diastolic',
          'stepCount',
          'battery',
          'location',
        ],
      },
    },
    order: [['observedAt', 'ASC']],
  });

  // Group by type
  const charts = {
    heart_rate: [],
    temperature: [],
    blood_oxygen: [],
    blood_pressure_systolic: [],
    blood_pressure_diastolic: [],
    step_count: [],
    battery: [],
    location: [],
  };

  measurements.forEach(m => {
    const timestamp = m.observedAt.toISOString();

    switch (m.measurementType) {
      case 'heartRate':
        charts.heart_rate.push({
          timestamp,
          value: parseFloat(m.value),
        });
        break;
      case 'temperature':
        charts.temperature.push({
          timestamp,
          value: parseFloat(m.value),
        });
        break;
      case 'bloodOxygen':
        charts.blood_oxygen.push({
          timestamp,
          value: parseFloat(m.value),
        });
        break;
      case 'systolic':
        charts.blood_pressure_systolic.push({
          timestamp,
          value: parseFloat(m.value),
        });
        break;
      case 'diastolic':
        charts.blood_pressure_diastolic.push({
          timestamp,
          value: parseFloat(m.value),
        });
        break;
      case 'stepCount':
        charts.step_count.push({
          timestamp,
          value: parseInt(m.value),
        });
        break;
      case 'battery':
        charts.battery.push({
          timestamp,
          value: parseFloat(m.value),
        });
        break;
      case 'location':
        const loc = this.parseJSON(m.value, { latitude: 0, longitude: 0 });
        charts.location.push({
          timestamp,
          latitude: loc.latitude,
          longitude: loc.longitude,
        });
        break;
    }
  });

  return charts;
}
```

---

### Service: Transform Logic

**File**: `src/modules/smart-watch/smart-watch.service.ts`

```typescript
@Injectable()
export class SmartWatchService {
  constructor(
    private readonly alertService: AlertService,
    private readonly measurementService: MeasurementService,
  ) {}

  async transformToISmartWatch(
    device: SmartMonitoringDevice,
  ): Promise<ISmartWatch> {
    // 1. Get measurements
    const measurements = device.latestMeasurements || [];

    // Helper
    const findValue = (type: string, defaultValue: any = null) => {
      const m = measurements.find(m => m.measurementType === type);
      return m?.value || defaultValue;
    };

    // 2. Get recent alerts (last 10 minutes)
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentAlerts = await this.alertService.findAll({
      where: {
        deviceSn: device.deviceSn,
        timestamp: { [Op.gte]: tenMinutesAgo },
      },
      order: [['timestamp', 'DESC']],
      limit: 50,
    });

    // 3. Parse location
    let location = { latitude: 0, longitude: 0 };
    try {
      const locationValue = findValue('location');
      if (locationValue) {
        location = JSON.parse(locationValue);
      }
    } catch (e) {
      // Invalid JSON
    }

    // 4. Compute status
    const status = this.computeStatus(device, measurements, recentAlerts);

    // 5. Groups (P2 - empty array for now)
    const groups = [];

    // 6. Transform
    return {
      // Basic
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
      heart_rate: parseFloat(findValue('heartRate', '0')),
      temperature: parseFloat(findValue('temperature', '0')),
      blood_oxygen: parseFloat(findValue('bloodOxygen', '0')),
      blood_pressure_systolic: parseFloat(findValue('systolic', '0')),
      blood_pressure_diastolic: parseFloat(findValue('diastolic', '0')),
      step_count: parseInt(findValue('stepCount', '0')),
      calorie: parseFloat(findValue('calorie', '0')),
      distance_travel: parseFloat(findValue('distanceTravel', '0')),
      fatigue: parseFloat(findValue('fatigue', '0')),
      on_body: parseInt(findValue('onBody', '0')),

      // Location
      longitude: location.longitude || 0,
      latitude: location.latitude || 0,
      location_id: device.location_id,
      location_timeout: device.location_timeout,
      location_timeout_unit: device.location_timeout_unit,

      // Device status
      battery: parseFloat(findValue('battery', '0')),
      rssi: findValue('signalStrength', ''),
      isConnected: findValue('onlineStatus') === 'true',

      // Event/Status
      event: recentAlerts[0]?.alertType || '',
      status,
      action: recentAlerts[0]?.metadata || null,

      // Boolean alerts
      standstill: findValue('standstill') === 'true',
      sos: recentAlerts.some(a => a.alertType === 'sos'),
      fall: recentAlerts.some(a => a.alertType === 'fall'),
      health_abnormal: recentAlerts.some(
        a => a.alertType === 'health_abnormal',
      ),
      watch_off: recentAlerts.some(a => a.alertType === 'watch_off'),
      helmet_off: recentAlerts.some(a => a.alertType === 'helmet_off'),
      clock_in: findValue('clock_in') === 'true',
      area_in: recentAlerts.some(a => a.alertType === 'area_in'),
      geo_fence: recentAlerts.some(a => a.alertType === 'geo_fence'),

      // Timeouts
      health_event_timeout: device.health_event_timeout || 10,

      // Groups
      groups,
    };
  }

  private computeStatus(
    device: SmartMonitoringDevice,
    measurements: DeviceLatestMeasurement[],
    recentAlerts: SmartMonitoringDeviceAlert[],
  ): string {
    // ACTIVE: có alert trong 10 phút
    if (recentAlerts.length > 0) {
      return 'ACTIVE';
    }

    // IDLE: có measurement trong 30 phút nhưng không có alert
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const hasRecentMeasurement = measurements.some(
      m => new Date(m.observedAt) > thirtyMinutesAgo,
    );
    if (hasRecentMeasurement) {
      return 'IDLE';
    }

    // INACTIVE: không có measurement gần đây
    return 'INACTIVE';
  }

  private parseJSON(jsonString: string, defaultValue: any): any {
    try {
      return JSON.parse(jsonString);
    } catch {
      return defaultValue;
    }
  }
}
```

---

## Phase 2: P1 APIs (Enhanced - 2-3 days)

### API 6: `GET /api/smart-watch/config/:id` — Get Config

```typescript
@Get('config/:id')
@UseGuards(AuthGuard)
async getConfig(@Param('id') id: string) {
  const device = await this.deviceService.findOne({
    where: { deviceSn: id },
  });

  if (!device) {
    throw new NotFoundException('Device not found');
  }

  return {
    name: device.deviceName,
    description: device.description,
    color: device.color,
    location_timeout: device.location_timeout,
    location_timeout_unit: device.location_timeout_unit,
    health_event_timeout: device.health_event_timeout,
    groups: [], // TODO: P2
  };
}
```

### API 7: `PUT /api/smart-watch/config/:id` — Update Config

```typescript
@Put('config/:id')
@UseGuards(AuthGuard)
async updateConfig(
  @Param('id') id: string,
  @Body() dto: UpdateSmartWatchConfigDto,
) {
  const device = await this.deviceService.findOne({
    where: { deviceSn: id },
  });

  if (!device) {
    throw new NotFoundException('Device not found');
  }

  await this.deviceService.update(device.id, {
    deviceName: dto.name,
    description: dto.description,
    color: dto.color,
    location_timeout: dto.location_timeout,
    location_timeout_unit: dto.location_timeout_unit,
    health_event_timeout: dto.health_event_timeout,
  });

  return { message: 'Config updated successfully' };
}
```

### API 8: `PATCH /api/smart-watch/:id` — Fake Event (Testing)

```typescript
@Patch(':id')
@UseGuards(AuthGuard)
async updateSmartWatch(
  @Param('id') id: string,
  @Body() dto: any,
) {
  // For testing - update any fields
  const device = await this.deviceService.findOne({
    where: { deviceSn: id },
  });

  if (!device) {
    throw new NotFoundException('Device not found');
  }

  await this.deviceService.update(device.id, dto);

  return this.smartWatchService.transformToISmartWatch(device);
}
```

### API 9-10: Settings APIs

```typescript
@Get('companies/settings')
@UseGuards(AuthGuard)
async getSettings(@Request() req) {
  // Reuse notification settings hoặc tạo mới
  // TODO: Implement
  return {};
}

@Put('companies/settings')
@UseGuards(AuthGuard)
async updateSettings(@Request() req, @Body() dto: any) {
  // TODO: Implement
  return {};
}
```

---

## Phase 3: P2 APIs (Groups - 3 days)

### Step 3.1: Create Tables

```sql
CREATE TABLE cic_cmp_smart_monitoring_device_groups (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  siteId VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  is_deleted BOOLEAN DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_site_id (siteId)
);

CREATE TABLE cic_cmp_smart_monitoring_device_group_devices (
  deviceSn VARCHAR(255) NOT NULL,
  groupId VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (deviceSn, groupId),
  FOREIGN KEY (deviceSn) REFERENCES cic_cmp_smart_monitoring_devices(deviceSn) ON DELETE CASCADE,
  FOREIGN KEY (groupId) REFERENCES cic_cmp_smart_monitoring_device_groups(id) ON DELETE CASCADE
);
```

### Step 3.2: Models

**File**: `src/database/models/smart-monitoring-device-group.model.ts`

```typescript
@Table({ tableName: 'cic_cmp_smart_monitoring_device_groups' })
export class SmartMonitoringDeviceGroup extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id: string;

  @Column(DataType.STRING)
  siteId: string;

  @Column(DataType.STRING)
  name: string;

  @Default(false)
  @Column(DataType.BOOLEAN)
  is_deleted: boolean;

  @BelongsToMany(
    () => SmartMonitoringDevice,
    () => SmartMonitoringDeviceGroupDevice,
  )
  devices: SmartMonitoringDevice[];
}
```

### Step 3.3: CRUD APIs

```typescript
// GET /api/smart-watch/smart-watch-groups
@Get('smart-watch-groups')
@UseGuards(AuthGuard)
async getGroups(@Request() req) {
  return this.groupService.findAll({
    where: { siteId: req.user.company_code, is_deleted: false },
  });
}

// POST /api/smart-watch/smart-watch-groups
@Post('smart-watch-groups')
@UseGuards(AuthGuard)
async createGroup(@Request() req, @Body() dto: { name: string }) {
  return this.groupService.create({
    siteId: req.user.company_code,
    name: dto.name,
  });
}

// PUT /api/smart-watch/smart-watch-groups/:id
// DELETE /api/smart-watch/smart-watch-groups/:id
// ... similar CRUD operations
```

---

## Phase 4: P3 APIs (Optional - on demand)

- Messages: `GET/POST /api/smart-watch-message`
- Weather warnings: `GET /api/weather-warning-alerts`
- Locations: `GET /api/smart-watch-location`
- Other APIs as needed

---

## Implementation Checklist

### ✅ P0 - MVP (5 APIs) — 3-4 days
- [ ] **0.1** DB migration: Add 13 columns to `smart_monitoring_devices`
- [ ] **0.2** Add critical performance indexes
- [ ] **0.3** Update model definition
- [ ] **1.1** Create smart-watch module (controller, service, DTOs)
- [ ] **1.2** Implement `transformToISmartWatch()` service method
- [ ] **1.3** API: `GET /api/smart-watch` (device list)
- [ ] **1.4** API: `GET /api/smart-watch/:id` (device detail)
- [ ] **1.5** API: `GET /api/smart-watch/charts/alert-events` (alert events)
- [ ] **1.6** API: `GET /api/smart-watch/charts/alert-event-stats` (statistics)
- [ ] **1.7** API: `GET /api/smart-watch/charts/device-monitoring` (charts)
- [ ] **1.8** Test với ECMP UI (point to CMP)
- [ ] **1.9** Verify 3 tabs render correctly

### ✅ P1 - Enhanced (5 APIs) — 2-3 days
- [ ] **2.1** API: `GET /api/smart-watch/config/:id`
- [ ] **2.2** API: `PUT /api/smart-watch/config/:id`
- [ ] **2.3** API: `PATCH /api/smart-watch/:id` (fake event)
- [ ] **2.4** API: `GET /api/smart-watch/companies/settings`
- [ ] **2.5** API: `PUT /api/smart-watch/companies/settings`

### ✅ P2 - Groups (9 APIs) — 3 days
- [ ] **3.1** Create group tables
- [ ] **3.2** Create group models
- [ ] **3.3** Implement group CRUD APIs (5 endpoints)
- [ ] **3.4** Update device APIs to support group filtering
- [ ] **3.5** Implement POST/DELETE device APIs
- [ ] **3.6** Bulk create API
- [ ] **3.7** Check serial number API

### ✅ P3 - Optional (on demand)
- [ ] Messages feature
- [ ] Weather warnings
- [ ] Location tracking
- [ ] Alert recipients

---

## Testing Plan

### Unit Tests
- Transform logic (`transformToISmartWatch`)
- Status computation
- JSON parsing helpers

### Integration Tests
- Each API endpoint
- Query performance (with/without indexes)
- Edge cases (empty data, missing fields)

### E2E Tests
- ECMP UI compatibility
- All 3 tabs render correctly
- Filters work
- Detail modal works
- Charts load

### Performance Tests
- Device list query: <300ms for 500 devices
- Alert events query: <1s for 10k alerts
- Monitoring charts: <2s for 1M measurements
- Alert stats aggregation: <3s for 7 days data

---

## Rollout Plan

### Development (Week 1)
- Implement P0 APIs
- Local testing

### Staging (Week 2)
- Deploy to staging
- Point ECMP UI staging to CMP staging
- QA testing all 3 tabs
- Performance testing

### Production (Week 3-4)
- Gradual rollout:
  - Week 3: 10% traffic to CMP
  - Week 4: 50% traffic to CMP
  - Week 5: 100% traffic to CMP
  - Week 6: Decommission ECMP smart watch APIs

---

## Notes for SP Team

### Measurement Types Required
SP phải push các measurement types sau:

**Health**:
- `heartRate` (Number, BPM)
- `temperature` (Number, °C)
- `bloodOxygen` (Number, %)
- `systolic` (Number, mmHg)
- `diastolic` (Number, mmHg)
- `stepCount` (Integer)
- `calorie` (Number, kcal)
- `distanceTravel` (Number, m)
- `fatigue` (Number, score)
- `onBody` (Integer, 0/1)

**Device**:
- `battery` (Number, %)
- `signalStrength` (String/Number, RSSI)
- `onlineStatus` (String, 'true'/'false')

**Location**:
- `location` (String, JSON: `{"latitude": 22.3, "longitude": 114.1}`)

**Activity**:
- `standstill` (String, 'true'/'false')
- `clock_in` (String, 'true'/'false')

### Alert Types Required
SP phải push các alert types sau:

**Critical**:
- `sos`
- `fall`
- `enter_restricted_zone`
- `exit_safety_zone`
- `health_abnormal`

**Warning**:
- `high_heart_rate`
- `low_heart_rate`
- `high_temperature`
- `low_temperature`
- `standstill`
- `watch_off`
- `helmet_off`
- `geo_fence`

**Info**:
- `low_battery`
- `area_in`
- `clock_in`

### Alert Metadata
Alerts nên include sensor values at alert time trong metadata:
```json
{
  "latitude": 22.32232,
  "longitude": 114.17722,
  "heart_rate": 120,
  "temperature": 38.5,
  "battery": 20
}
```

---

## Performance Optimization Tips

### Indexes Usage
```sql
-- Check index usage
EXPLAIN SELECT * FROM cic_cmp_smart_monitoring_device_measurements
WHERE deviceSn = 'SW001'
  AND observedAt BETWEEN '2024-01-01' AND '2024-01-02'
  AND measurementType = 'heartRate';
```

### Query Optimization
- Use `LIMIT` for all list queries
- Add pagination for large result sets
- Cache device list (30s TTL)
- Batch device name lookups (avoid N+1)

### Data Retention
```sql
-- Delete old measurements (older than 90 days)
DELETE FROM cic_cmp_smart_monitoring_device_measurements
WHERE observedAt < DATE_SUB(NOW(), INTERVAL 90 DAY)
LIMIT 10000;
```

---

**Status**: ✅ Ready for Implementation
**Estimated Effort**: 8-10 days total (P0: 4 days, P1: 2 days, P2: 3 days)
**Recommendation**: Start with P0, verify UI works, then add P1/P2 incrementally
