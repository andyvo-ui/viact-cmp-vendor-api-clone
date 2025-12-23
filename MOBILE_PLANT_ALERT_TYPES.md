# Mobile Plant Alert Types

## Overview

Mobile Plant devices use custom alert types specifically designed for proximity warnings and approach detection. These alert types differ from the standard AI monitoring alert types and focus on spatial awareness and collision prevention.

## Alert Type Enumeration

### MobilePlantAlertType Enum

| Value | Alert Type | Description |
|-------|-----------|-------------|
| `1` | `TOO_CLOSE_DISTANCE` | Too close distance warning - triggered when an object or person is dangerously close to the mobile plant |
| `2` | `DIRECTLY_IN_FRONT_APPROACH` | Directly in front approach warning - triggered when something is approaching directly from the front |
| `3` | `DIRECTLY_BEHIND_APPROACH` | Directly behind approach warning - triggered when something is approaching directly from behind |
| `4` | `DIRECTLY_TO_THE_RIGHT_APPROACH` | Directly to the right approach warning - triggered when something is approaching directly from the right side |
| `5` | `DIRECTLY_TO_THE_LEFT_APPROACH` | Directly to the left approach warning - triggered when something is approaching directly from the left side |
| `6` | `UPPER_RIGHT_APPROACH` | Upper right approach warning - triggered when something is approaching from the upper right quadrant |
| `7` | `LOWER_RIGHT_APPROACH` | Lower right approach warning - triggered when something is approaching from the lower right quadrant |
| `8` | `UPPER_LEFT_APPROACH` | Upper left approach warning - triggered when something is approaching from the upper left quadrant |
| `9` | `LOWER_LEFT_APPROACH` | Lower left approach warning - triggered when something is approaching from the lower left quadrant |

## Directional Zones

Mobile Plant alert types are divided into directional zones for 360-degree awareness:

### Primary Directions (1-5)
- **Front (Type 2)**: Direct frontal approach
- **Behind (Type 3)**: Direct rear approach  
- **Right (Type 4)**: Direct right side approach
- **Left (Type 5)**: Direct left side approach
- **Close Proximity (Type 1)**: Any direction, critically close

### Secondary Directions (6-9)
These provide finer granularity for diagonal approaches:
- **Upper Right (Type 6)**: Elevated approach from right front/rear quadrant
- **Lower Right (Type 7)**: Ground-level approach from right front/rear quadrant
- **Upper Left (Type 8)**: Elevated approach from left front/rear quadrant
- **Lower Left (Type 9)**: Ground-level approach from left front/rear quadrant

## Visual Representation

```
                    FRONT (2)
                       ↑
         UL (8) ╱─────┼─────╲ UR (6)
               ╱      │      ╲
              ╱       │       ╲
    LEFT (5) ────────┼────────── RIGHT (4)
              ╲       │       ╱
               ╲      │      ╱
         LL (9) ╲─────┼─────╱ LR (7)
                       ↓
                   BEHIND (3)

        TOO CLOSE (1): Center circle
```

## Usage in API

### Request Example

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

### TypeScript Usage

```typescript
import { MobilePlantAlertType, MobilePlantAlertTypeLabels } from './enums/mobile-plant-alert-type.enum';

// Using the enum value
const alertType = MobilePlantAlertType.TOO_CLOSE_DISTANCE; // 1

// Getting the human-readable label
const label = MobilePlantAlertTypeLabels[MobilePlantAlertType.TOO_CLOSE_DISTANCE];
// Returns: "Too close distance warning"
```

## Alert Level Recommendations

### Critical (Level 2)
Recommended for:
- Type 1 (Too Close Distance) - Immediate collision risk
- Any type when distance < 1 meter

### Major (Level 1)
Recommended for:
- Types 2-5 (Direct approaches) - Clear path to collision
- Types 6-9 (Diagonal approaches) when speed is high

### Notification (Level 0)
Recommended for:
- Types 6-9 (Diagonal approaches) at safe distance
- Early warning scenarios
- Testing/calibration alerts

## Multilingual Support

All alert messages support three language variants:

| Language Code | Description | Example |
|---------------|-------------|---------|
| `en-HK` | English (Hong Kong) | "Too close distance warning" |
| `zh-HK` | Traditional Chinese | "距離過近警告" |
| `zh-CN` | Simplified Chinese | "距离过近警告" |

## Implementation Files

### Created Files
1. **Enum Definition**: `src/modules/mobile-plant/enums/mobile-plant-alert-type.enum.ts`
   - Defines all 9 alert types
   - Provides human-readable labels

2. **DTO Update**: `src/modules/mobile-plant/dto/push-ai-alert.dto.ts`
   - Custom DTO for Mobile Plant alerts
   - Validates alert type against MobilePlantAlertType enum

3. **Controller Update**: `src/modules/mobile-plant/controllers/mobile-plant-alerts.controller.ts`
   - Updated examples to showcase new alert types
   - Provides multiple usage scenarios

## Differences from AI Monitoring Alert Types

| Feature | AI Monitoring | Mobile Plant |
|---------|--------------|--------------|
| Total Types | 17 | 9 |
| Focus | Behavioral violations | Spatial proximity |
| Examples | Smoking, No helmet | Direction-based warnings |
| Use Case | Personnel monitoring | Collision prevention |

## Best Practices

1. **Alert Type Selection**
   - Use Type 1 for any critically close scenario regardless of direction
   - Use Types 2-5 for clear directional threats
   - Use Types 6-9 when elevation matters (crane, excavator operations)

2. **Alert Level Guidelines**
   - Always use Level 2 for Type 1 alerts
   - Consider object speed when setting level for directional alerts
   - Use Level 0 for zone awareness without immediate threat

3. **Message Content**
   - Keep messages concise and action-oriented
   - Include distance information when available
   - Specify the threat (person, vehicle, object) if known

4. **Metadata Usage**
   - Always include triggerPersonnel when identifiable
   - Provide imageUrl for verification and audit trail
   - Use notifyRecipient for automated alert escalation

## Testing

### Test Coverage Checklist

- [ ] All 9 alert types validate correctly
- [ ] Invalid alert type (0, 10+) is rejected
- [ ] Multilingual messages work for all types
- [ ] Alert level validation (0-2) enforces correctly
- [ ] Direction-specific alerts map to correct zones
- [ ] Type 1 alerts can occur with any direction

### Sample Test Data

```typescript
const testAlerts = [
  { alertType: 1, description: 'Critical proximity' },
  { alertType: 2, description: 'Front approach' },
  { alertType: 3, description: 'Rear approach' },
  { alertType: 4, description: 'Right approach' },
  { alertType: 5, description: 'Left approach' },
  { alertType: 6, description: 'Upper-right diagonal' },
  { alertType: 7, description: 'Lower-right diagonal' },
  { alertType: 8, description: 'Upper-left diagonal' },
  { alertType: 9, description: 'Lower-left diagonal' },
];
```

## Related Documentation

- [MOBILE_PLANT_ALERTS_API.md](MOBILE_PLANT_ALERTS_API.md) - API specification
- [AI_MONITORING_ALERTS_API.md](AI_MONITORING_ALERTS_API.md) - AI Monitoring alert types for comparison
- [API_EXAMPLES.md](API_EXAMPLES.md) - General API usage examples

## Future Enhancements

Potential improvements to consider:

1. **Distance Thresholds**: Add configurable distance thresholds per alert type
2. **Speed Integration**: Factor in approach speed for dynamic alert levels
3. **Zone Mapping**: Visual zone configuration per device type
4. **Alert Suppression**: Reduce duplicate alerts for same threat
5. **Composite Alerts**: Multiple simultaneous directional threats



