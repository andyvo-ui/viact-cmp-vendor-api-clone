# Mobile Plant Custom Alert Types - Implementation Summary

## Overview

This document summarizes the implementation of custom alert types for the Mobile Plant module, providing 9 specialized proximity warning types designed for collision prevention and spatial awareness around mobile plant equipment.

## Implementation Date

December 17, 2025

## Changes Made

### 1. New Enum File Created

**File**: `src/modules/mobile-plant/enums/mobile-plant-alert-type.enum.ts`

**Purpose**: Define 9 custom alert types specific to mobile plant proximity warnings

**Alert Types Implemented**:
1. Too close distance warning
2. Directly in front approach warning
3. Directly behind approach warning
4. Directly to the right approach warning
5. Directly to the left approach warning
6. Upper right approach warning
7. Lower right approach warning
8. Upper left approach warning
9. Lower left approach warning

**Features**:
- Enum values 1-9 for each alert type
- Human-readable labels for each type
- Exported `MobilePlantAlertTypeLabels` mapping

### 2. Custom DTO Created

**File**: `src/modules/mobile-plant/dto/push-ai-alert.dto.ts`

**Changes**:
- Replaced simple re-export with full custom DTO
- Changed from `AiAlertType` enum to `MobilePlantAlertType` enum
- Updated validation to use `@IsEnum(MobilePlantAlertType)`
- Updated Swagger documentation with new alert type range (1-9)
- Customized examples to show Mobile Plant specific alerts

**Key Differences from AI Monitoring DTO**:
- Alert type validation: 1-9 (vs 1-17 for AI monitoring)
- Focus on directional/proximity alerts
- Mobile Plant specific example data

### 3. Controller Documentation Updated

**File**: `src/modules/mobile-plant/controllers/mobile-plant-alerts.controller.ts`

**Changes**:
- Updated API examples to showcase new alert types
- Added two example scenarios:
  1. Single "Too close distance warning" (Type 1)
  2. Multiple approach warnings (Types 2, 5, 8)
- Updated device serial number format to "MP-SN-XXX"
- Enhanced multilingual message examples

### 4. Comprehensive Documentation

**File**: `MOBILE_PLANT_ALERT_TYPES.md`

**Contents**:
- Complete alert type reference table
- Visual directional zone diagram
- Usage examples (JSON and TypeScript)
- Alert level recommendations
- Multilingual support details
- Best practices guide
- Testing checklist
- Comparison with AI Monitoring alerts

## Alert Type Breakdown

### Directional Coverage

```
Front (2), Behind (3), Left (5), Right (4): Primary directions
Upper-Left (8), Lower-Left (9), Upper-Right (6), Lower-Right (7): Diagonal zones
Too Close (1): Critical proximity from any direction
```

### Severity Recommendations

**Critical (Level 2)**:
- Type 1 (Too Close Distance)
- Any type when distance < 1 meter

**Major (Level 1)**:
- Types 2-5 (Direct approaches)
- Types 6-9 with high approach speed

**Notification (Level 0)**:
- Early warnings at safe distance
- Diagonal approaches (Types 6-9) at low speed

## Technical Architecture

### Validation Flow

1. **Request Validation** (`class-validator`)
   - `@IsEnum(MobilePlantAlertType)` ensures alertType is 1-9
   - Other standard validations (required fields, date format, etc.)

2. **Business Logic** (Service Layer)
   - Organization validation (siteId/cicSiteId)
   - Device existence check
   - Alert ID uniqueness

3. **Database Storage**
   - Stored in `mobile_plant_alerts` table
   - Alert type stored as INTEGER (1-9)
   - Alert message stored as JSON (multilingual)

### API Endpoint

```
POST /api/v1.0.0/measurementTypes/Mobile_Plant/alerts
```

**Permission Required**: `mobile_plant_alert:create`

## Example Request

```json
{
  "siteId": "1696483888072",
  "deviceSn": "MP-SN-001",
  "pushTime": "2025-04-21T15:41:43+08:00",
  "alertId": "434803328403",
  "alertType": 1,
  "alertLevel": 1,
  "alertMessage": {
    "en-HK": "Too close distance warning",
    "zh-HK": "距離過近警告",
    "zh-CN": "距离过近警告"
  },
  "alertTime": "2025-04-21T15:41:43+08:00",
  "metadata": {
    "notifyRecipient": {
      "StaffID": "5743763",
      "name": "Mike",
      "phone": "65460369"
    },
    "triggerPersonnel": "Jack",
    "imageUrl": "https://example.com/alert-image.jpeg"
  }
}
```

## Comparison: AI Monitoring vs Mobile Plant Alerts

| Aspect | AI Monitoring | Mobile Plant |
|--------|---------------|--------------|
| **Total Alert Types** | 17 | 9 |
| **Focus Area** | Behavioral safety violations | Spatial proximity & collision prevention |
| **Example Types** | Smoking, No helmet, Fatigued driving | Front approach, Too close, Left side approach |
| **Primary Use Case** | Personnel safety monitoring | Vehicle/equipment collision prevention |
| **Directional Info** | Not applicable | Core feature (8 of 9 types) |
| **Alert Range** | 1-17 | 1-9 |

## Benefits

1. **Specialized Warnings**: Alert types designed specifically for mobile plant collision scenarios
2. **360° Coverage**: Complete directional awareness with 8 zones plus critical proximity
3. **Clear Semantics**: Alert type names clearly indicate threat direction
4. **Appropriate Granularity**: 9 types provide sufficient detail without overwhelming operators
5. **Vertical Awareness**: Upper/lower quadrants help with elevated equipment (cranes, excavators)

## Files Modified/Created

### Created
- ✅ `src/modules/mobile-plant/enums/mobile-plant-alert-type.enum.ts`
- ✅ `MOBILE_PLANT_ALERT_TYPES.md`
- ✅ `MOBILE_PLANT_ALERT_TYPES_IMPLEMENTATION_SUMMARY.md`

### Modified
- ✅ `src/modules/mobile-plant/dto/push-ai-alert.dto.ts`
- ✅ `src/modules/mobile-plant/controllers/mobile-plant-alerts.controller.ts`

## Testing Checklist

- [x] Enum values defined (1-9)
- [x] Human-readable labels provided
- [x] DTO validation updated to new enum
- [x] Swagger documentation updated
- [x] Controller examples updated
- [ ] Unit tests for enum validation
- [ ] Integration tests for alert creation with new types
- [ ] E2E tests for all 9 alert types
- [ ] Performance testing with batch alerts

## Deployment Considerations

1. **Backward Compatibility**: 
   - New alert types are mobile plant specific
   - Does not affect existing AI monitoring alerts
   - Shares same database table structure

2. **Client Updates**:
   - Clients must update to use new alert type values (1-9)
   - Old alert type values (if any) will be rejected by validation

3. **Database**:
   - No schema changes required
   - Alert type stored as INTEGER, same as before
   - No data migration needed

4. **Monitoring**:
   - Track distribution of alert types to identify common threats
   - Monitor alert frequency per device/zone
   - Analyze alert level usage patterns

## Future Enhancements

1. **Configurable Thresholds**: Distance/speed thresholds per alert type
2. **Alert Analytics**: Dashboard showing directional threat patterns
3. **Zone Configuration**: Custom zone angles/sizes per equipment type
4. **Composite Alerts**: Handle multiple simultaneous threats
5. **Machine Learning**: Predict collision risk based on historical patterns

## Related APIs

- **16.1HW-MP-001**: Push Mobile Plant device data
- **16.2HW-MP-002**: Push Mobile Plant measurements data
- **16.3HW-MP-003**: Push Mobile Plant alerts data *(Updated with new alert types)*
- **16.4HW-MP-004**: Push Mobile Plant alert video data
- **16.5HW-MP-005**: Push Mobile Plant alert handling status

## References

- Source Image: 9 warning types specification
- Similar Implementation: AI Monitoring alert types (17 types)
- Pattern: Tower Crane alerts (reuses AI monitoring types)

## Changelog

### 2025-12-17 - Initial Implementation
- Created MobilePlantAlertType enum with 9 types
- Customized PushMobilePlantAlertDto to use new enum
- Updated controller examples and documentation
- Added comprehensive documentation

## Support

For questions or issues regarding Mobile Plant alert types:
1. Review `MOBILE_PLANT_ALERT_TYPES.md` for usage guidance
2. Check Swagger documentation at `/api/docs`
3. Verify alert type values are within 1-9 range
4. Ensure multilingual messages are provided for all alerts



