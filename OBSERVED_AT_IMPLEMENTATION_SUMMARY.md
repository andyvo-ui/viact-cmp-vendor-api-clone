# ObservedAt Field Implementation Summary

## Overview
Added `observedAt` column to all measurement models and DTOs to track when measurements were actually observed (as opposed to when they were pushed to the system).

## Implementation Date
December 31, 2025

## Changes Made

### 1. Database Models Updated

Added `observedAt` column to all 7 measurement models:

1. **AI Monitoring Measurements** (`ai-monitoring-measurement.model.ts`)
2. **Smart Monitoring Device Measurements** (`smart-monitoring-device-measurement.model.ts`)
3. **Tower Crane Measurements** (`tower-crane-measurement.model.ts`)
4. **Mobile Plant Measurements** (`mobile-plant-measurement.model.ts`)
5. **Confined Space Measurements** (`confined-space-measurement.model.ts`)
6. **Lock Key Measurements** (`lock-key-measurement.model.ts`)
7. **Scaffold Coupler Measurements** (`scaffold-coupler-measurement.model.ts`)

#### Model Changes
- Added `observedAt` column (DATE type, nullable)
- Added index on `observedAt` for query performance
- Column comment: "Observed Time (ISO 8601) - when the measurement was actually observed"

### 2. DTOs Updated

Added `observedAt` field to all measurement DTOs:

1. **AI Monitoring** - `push.ai-monitoring-measurement.param.dto.ts`
2. **Tower Crane** - `push.tower-crane-measurement.param.dto.ts`
3. **Mobile Plant** - `push.mobile-plant-measurement.param.dto.ts`
4. **Confined Space** - `push.measurement.param.dto.ts`
5. **Lock Key** - `push.measurement.param.dto.ts`
6. **Scaffold Coupler** - `push.scaffold-coupler-measurement.param.dto.ts`
7. **Unified Measurements** - `measurement-item.dto.ts` (already had it)

#### DTO Changes
- Added optional `observedAt` field (string, ISO 8601 format)
- Validation: `@IsString()`, `@IsOptional()`
- API documentation with example

### 3. Services Updated

Updated all 7 measurement services to handle `observedAt`:

1. **SmartMonitoringMeasurementsService** - Added `observedAt` conversion and bulkCreate update
2. **AiMonitoringMeasurementsService** - Added `observedAt` conversion
3. **TowerCraneMeasurementsService** - Added `observedAt` conversion
4. **MobilePlantMeasurementsService** - Added `observedAt` conversion
5. **ConfinedSpaceMeasurementsService** - Added `observedAt` conversion
6. **LockKeyMeasurementsService** - Added `observedAt` conversion
7. **ScaffoldCouplerMeasurementsService** - Added `observedAt` conversion

#### Service Changes
- Convert `observedAt` string to Date object when present
- Set to `null` if not provided
- Pass through to database models

### 4. Unified Measurements Service Updated

Updated `MeasurementsService` to pass `observedAt` from unified API to category-specific services:

- All 7 transformation methods updated
- `observedAt` extracted from `MeasurementItemDto`
- Passed to category-specific service DTOs

### 5. Database Migration Script

Created migration script: `27-add-observed-at-to-measurements.sql`

Features:
- Adds `observedAt` column to all 7 measurement tables
- Creates indexes for query performance
- Adds column comments
- Uses `IF NOT EXISTS` for idempotency

## Field Specification

### Database Column
```sql
"observedAt" TIMESTAMP WITH TIME ZONE
```

### DTO Field
```typescript
@ApiProperty({
  description: 'Observed Time (ISO 8601) - when the measurement was actually observed',
  example: '2025-01-06T14:40:16+08:00',
  required: false,
})
@IsString()
@IsOptional()
observedAt?: string;
```

### Model Field
```typescript
@Column({
  type: DataType.DATE,
  allowNull: true,
  comment: 'Observed Time (ISO 8601) - when the measurement was actually observed',
})
@Index
observedAt: Date;
```

## Use Cases

### 1. Real-time Measurements
When measurements are pushed immediately after observation:
```json
{
  "pushAt": "2025-01-06T10:30:00+08:00",
  "observedAt": "2025-01-06T10:30:00+08:00"
}
```

### 2. Delayed Push
When measurements are collected offline and pushed later:
```json
{
  "pushAt": "2025-01-06T14:00:00+08:00",
  "observedAt": "2025-01-06T10:30:00+08:00"
}
```

### 3. Backward Compatibility
When `observedAt` is not provided (existing integrations):
```json
{
  "pushAt": "2025-01-06T10:30:00+08:00"
  // observedAt will be null in database
}
```

## API Impact

### Unified Measurements API (POST /measurements)

Request body now supports `observedAt` in each measurement item:

```json
[
  {
    "category4S": "smart-monitoring-device",
    "siteId": "1693279120646",
    "deviceSn": "ac0003a0550",
    "pushAt": "2025-01-06T10:30:00+08:00",
    "measurements": [
      {
        "metricType": "heartRate",
        "dataType": "number",
        "value": 120,
        "unit": "/min",
        "observedAt": "2025-01-06T10:30:00+08:00"
      }
    ]
  }
]
```

### Category-Specific APIs

All category-specific measurement APIs now support `observedAt`:
- POST /measurementTypes/Smart_Monitoring_Device/measurements
- POST /measurementTypes/AI_Monitoring/measurements
- POST /measurementTypes/Tower_Crane/measurements
- POST /measurementTypes/Mobile_Plant_Operation/measurements
- POST /measurementTypes/Confined_Space/measurements
- POST /measurementTypes/Lock_Key/measurements
- POST /measurementTypes/Scaffold_Coupler/measurements

## Benefits

1. **Accurate Timestamps**: Distinguish between when data was observed vs when it was pushed
2. **Offline Support**: Better support for devices that collect data offline
3. **Data Quality**: Improved data quality for analytics and reporting
4. **Backward Compatible**: Optional field doesn't break existing integrations
5. **Query Performance**: Indexed for efficient time-based queries

## Migration Notes

### For Existing Data
- Existing records will have `observedAt = null`
- No data migration required
- Applications can continue to use `pushTime` for existing records

### For New Integrations
- Recommended to always provide `observedAt`
- Should match `pushAt` for real-time measurements
- Should reflect actual observation time for delayed pushes

### For Queries
- Can filter by `observedAt` for more accurate time-based analysis
- Fall back to `pushTime` when `observedAt` is null
- Consider using `COALESCE(observedAt, pushTime)` in queries

## Testing Recommendations

1. **With observedAt**: Test measurements with explicit observation time
2. **Without observedAt**: Test backward compatibility (field omitted)
3. **Time Difference**: Test scenarios where observedAt differs from pushAt
4. **Null Handling**: Verify null values are handled correctly in queries
5. **Index Performance**: Test query performance with observedAt filters

## Files Modified

### Models (7 files)
- `src/database/models/ai-monitoring-measurement.model.ts`
- `src/database/models/smart-monitoring-device-measurement.model.ts`
- `src/database/models/tower-crane-measurement.model.ts`
- `src/database/models/mobile-plant-measurement.model.ts`
- `src/database/models/confined-space-measurement.model.ts`
- `src/database/models/lock-key-measurement.model.ts`
- `src/database/models/scaffold-coupler-measurement.model.ts`

### DTOs (6 files)
- `src/modules/ai-monitoring/dto/push.ai-monitoring-measurement.param.dto.ts`
- `src/modules/tower-crane/dto/push.tower-crane-measurement.param.dto.ts`
- `src/modules/mobile-plant/dto/push.mobile-plant-measurement.param.dto.ts`
- `src/modules/confined-space-monitoring/dto/push.measurement.param.dto.ts`
- `src/modules/lock-key-system/dto/push.measurement.param.dto.ts`
- `src/modules/scaffold-coupler-monitoring/dto/push.scaffold-coupler-measurement.param.dto.ts`

### Services (8 files)
- `src/modules/smart-monitoring/services/smart-monitoring-measurements.service.ts`
- `src/modules/ai-monitoring/services/ai-monitoring-measurements.service.ts`
- `src/modules/tower-crane/services/tower-crane-measurements.service.ts`
- `src/modules/mobile-plant/services/mobile-plant-measurements.service.ts`
- `src/modules/confined-space-monitoring/services/confined-space-measurements.service.ts`
- `src/modules/lock-key-system/services/lock-key-measurements.service.ts`
- `src/modules/scaffold-coupler-monitoring/services/scaffold-coupler-measurements.service.ts`
- `src/modules/measurements/services/measurements.service.ts`

### Database Migration (1 file)
- `init-db/27-add-observed-at-to-measurements.sql`

## Validation

✅ All linter errors resolved
✅ All models updated consistently
✅ All DTOs updated with validation
✅ All services handle conversion properly
✅ Database migration script created
✅ Backward compatible (optional field)
✅ Indexed for performance

## Next Steps

1. Run database migration: `27-add-observed-at-to-measurements.sql`
2. Update API documentation
3. Notify integration partners about new optional field
4. Update monitoring/analytics queries to use `observedAt` when available
5. Consider adding `observedAt` to response DTOs for GET endpoints

