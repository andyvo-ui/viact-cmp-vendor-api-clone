# Device SN Prefix Handling

## Problem

CMP lưu `deviceSn` với prefix theo category 4S:
- **DB**: `SM.CIC_SW_010` (Smart Monitoring prefix `SM.`)
- **ECMP UI expect**: `CIC_SW_010` (không có prefix)

## Prefix Mapping

Theo `src/common/constants/category4s.constant.ts`:

```typescript
export const CATEGORY_4S_TO_CMP_PREFIX: Record<string, string> = {
  'smart-monitoring-device': 'SM',
  'ai-monitoring': 'AM',
  'tower-crane': 'TC',
  'mobile-plant-operation': 'MP',
  'confined-space': 'CS',
  'lock-key': 'LK',
  'scaffold-coupler': 'SC',
  'mewp': 'MW',
  // ...
};
```

## Solution

### Helper Functions

**File**: `src/modules/smart-watch/utils/device-sn.utils.ts`

```typescript
/**
 * Strip prefix from deviceSn for external APIs
 * CMP stores: "SM.CIC_SW_010"
 * ECMP expects: "CIC_SW_010"
 */
export function stripDeviceSnPrefix(deviceSn: string): string {
  // Remove prefix pattern: "XX." where XX is 2+ uppercase letters
  return deviceSn.replace(/^[A-Z]{2,3}\./, '');
}

/**
 * Add prefix to deviceSn for internal queries
 * ECMP sends: "CIC_SW_010"
 * CMP needs: "SM.CIC_SW_010"
 */
export function addDeviceSnPrefix(deviceSn: string, prefix: string = 'SM'): string {
  // If already has prefix, return as is
  if (/^[A-Z]{2,3}\./.test(deviceSn)) {
    return deviceSn;
  }
  return `${prefix}.${deviceSn}`;
}

/**
 * Get prefix from deviceSn
 * "SM.CIC_SW_010" -> "SM"
 */
export function getDeviceSnPrefix(deviceSn: string): string | null {
  const match = deviceSn.match(/^([A-Z]{2,3})\./);
  return match ? match[1] : null;
}
```

## Usage in APIs

### Input (từ ECMP UI)

```typescript
// API: GET /api/smart-watch/:id
@Get(':id')
async getSmartWatchById(@Param('id') id: string) {
  // ECMP gửi: "CIC_SW_010"
  // Add prefix để query DB
  const fullDeviceSn = addDeviceSnPrefix(id, 'SM');

  const device = await this.deviceService.findOne({
    where: { deviceSn: fullDeviceSn }, // Query: "SM.CIC_SW_010"
  });

  // Transform response...
}
```

### Output (trả về ECMP UI)

```typescript
// Transform function
async transformToISmartWatch(device: SmartMonitoringDevice) {
  // DB: device.deviceSn = "SM.CIC_SW_010"
  // Strip prefix cho response
  const cleanSn = stripDeviceSnPrefix(device.deviceSn);

  return {
    id: cleanSn,           // "CIC_SW_010"
    sn: cleanSn,           // "CIC_SW_010"
    company_code: device.siteId,
    // ...
  };
}
```

## Impact on All APIs

### APIs nhận deviceSn từ ECMP (Input)
Cần **add prefix** trước khi query:
- ✅ `GET /api/smart-watch/:id`
- ✅ `GET /api/smart-watch/config/:id`
- ✅ `PUT /api/smart-watch/config/:id`
- ✅ `PATCH /api/smart-watch/:id`
- ✅ `DELETE /api/smart-watch/devices/:id`
- ✅ `POST /api/smart-watch/devices/check-device/:id`
- ✅ `GET /api/smart-watch/charts/device-monitoring` (query param `id`)

### APIs trả về deviceSn cho ECMP (Output)
Cần **strip prefix** trong response:
- ✅ `GET /api/smart-watch` → `ISmartWatch[]`
- ✅ `GET /api/smart-watch/:id` → `ISmartWatch`
- ✅ `GET /api/smart-watch/charts/alert-events` → `ISmartWatchEvent[]` (field `sn`)
- ✅ All APIs trả về device objects

## Database Queries

### Query by deviceSn
```typescript
// ❌ WRONG - ECMP gửi "CIC_SW_010", DB có "SM.CIC_SW_010"
const device = await this.deviceService.findOne({
  where: { deviceSn: id },
});

// ✅ CORRECT - Add prefix
const device = await this.deviceService.findOne({
  where: { deviceSn: addDeviceSnPrefix(id, 'SM') },
});
```

### Query measurements/alerts
```typescript
// Measurements & alerts cũng lưu full deviceSn với prefix
const measurements = await this.measurementService.findAll({
  where: {
    deviceSn: addDeviceSnPrefix(id, 'SM'),  // "SM.CIC_SW_010"
    observedAt: { [Op.between]: [from, to] },
  },
});
```

## Testing

### Test Cases

```typescript
describe('Device SN Prefix Utils', () => {
  it('should strip prefix correctly', () => {
    expect(stripDeviceSnPrefix('SM.CIC_SW_010')).toBe('CIC_SW_010');
    expect(stripDeviceSnPrefix('AM.AI_001')).toBe('AI_001');
    expect(stripDeviceSnPrefix('TC.CRANE_05')).toBe('CRANE_05');
  });

  it('should handle no prefix', () => {
    expect(stripDeviceSnPrefix('CIC_SW_010')).toBe('CIC_SW_010');
  });

  it('should add prefix correctly', () => {
    expect(addDeviceSnPrefix('CIC_SW_010', 'SM')).toBe('SM.CIC_SW_010');
    expect(addDeviceSnPrefix('AI_001', 'AM')).toBe('AM.AI_001');
  });

  it('should not duplicate prefix', () => {
    expect(addDeviceSnPrefix('SM.CIC_SW_010', 'SM')).toBe('SM.CIC_SW_010');
  });

  it('should extract prefix', () => {
    expect(getDeviceSnPrefix('SM.CIC_SW_010')).toBe('SM');
    expect(getDeviceSnPrefix('CIC_SW_010')).toBeNull();
  });
});
```

## Example Data Flow

### GET /api/smart-watch

**ECMP UI Request**: `GET /api/smart-watch?company_code=XPC`

**CMP Query**:
```sql
SELECT * FROM cic_cmp_smart_monitoring_devices
WHERE siteId = 'XPC'
  AND deviceSn LIKE 'SM.%'  -- Filter smart watch devices only
```

**DB Results**:
```
deviceSn: "SM.CIC_SW_010"
deviceSn: "SM.CIC_SW_020"
```

**CMP Response** (after strip prefix):
```json
[
  {
    "id": "CIC_SW_010",
    "sn": "CIC_SW_010",
    "name": "Smart Watch 001"
  },
  {
    "id": "CIC_SW_020",
    "sn": "CIC_SW_020",
    "name": "Smart Watch 002"
  }
]
```

### GET /api/smart-watch/:id

**ECMP UI Request**: `GET /api/smart-watch/CIC_SW_010`

**CMP Query** (after add prefix):
```sql
SELECT * FROM cic_cmp_smart_monitoring_devices
WHERE deviceSn = 'SM.CIC_SW_010'
```

**CMP Response** (after strip prefix):
```json
{
  "id": "CIC_SW_010",
  "sn": "CIC_SW_010",
  "name": "Smart Watch 001"
}
```

## Critical Notes

1. **Measurements & Alerts tables** cũng lưu full `deviceSn` với prefix
2. **JOIN queries** phải dùng full deviceSn
3. **Filter by device type**: Query `WHERE deviceSn LIKE 'SM.%'` để lấy chỉ smart watches
4. **Create device**: Khi ECMP gọi `POST /api/smart-watch/devices`, cần add prefix trước khi lưu DB
5. **Groups relation**: Nếu implement P2, junction table cũng phải lưu full deviceSn

## Updated Implementation Checklist

Add to Phase 0:
- [ ] Create `src/modules/smart-watch/utils/device-sn.utils.ts`
- [ ] Add unit tests for prefix utilities
- [ ] Update all APIs to use prefix utilities

---

**Critical**: Không được quên step này! Nếu không strip prefix, ECMP UI sẽ không match được data.
