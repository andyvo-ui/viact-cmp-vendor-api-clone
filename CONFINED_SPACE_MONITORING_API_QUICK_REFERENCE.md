# Confined Space Monitoring API - Quick Reference

## Base URL
```
https://domain/api/v1.0.0/measurementTypes/Confined_Space
```

## Authentication
All endpoints require Bearer token:
```
Authorization: Bearer {your-access-token}
```

## Endpoints

### 1. Push Devices (18.1HW-GD-001)
```http
POST /devices
Content-Type: application/json

[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "FS8162402058",
    "deviceName": "CEP01",
    "spaceName": "space 1",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "locationType": 1,
    "metadata": {
      "locationUrl": "https://xxxx.jpeg",
      "planX": "15",
      "planY": "30"
    }
  }
]
```

**Response**:
```json
{
  "code": 10000,
  "msg": "success"
}
```

---

### 2. Push Measurements (18.2HW-GD-002)
```http
POST /measurements
Content-Type: application/json

[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "SN-8655078237",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "measurement": {
      "type": "temperature",
      "dataType": "Number",
      "value": "25.5",
      "unit": "°C"
    }
  }
]
```

**Measurement Types**: temperature, o2, pm10, pm25, humidity, h2s, co, co2, ch4, lel, illuminance, windSpeed, onlineStatus, location

**Response**:
```json
{
  "code": 10000,
  "msg": "success"
}
```

---

### 3. Push Alerts (18.3HW-GD-003)
```http
POST /alerts
Content-Type: application/json

[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "ac0003a0456",
    "deviceName": "ADT33",
    "pushTime": "2025-01-05T05:15:37+08:00",
    "alertId": "4304984343",
    "alertLevel": 0,
    "alertType": 1,
    "alertMessage": {
      "en-HK": "Humidity Alert",
      "zh-HK": "濕度警報",
      "zh-CN": "湿度警报"
    },
    "alertTime": "2025-01-05T05:15:37+08:00",
    "alertNum": 296.0,
    "thresholdMax": 250.0,
    "thresholdMin": 50.0
  }
]
```

**Alert Levels**: 0 (Low), 1 (Medium), 2 (High)

**Response**:
```json
{
  "code": 10000,
  "msg": "success"
}
```

---

### 4. Push Alert Video (18.4HW-GD-004)
```http
POST /alertsVideo
Content-Type: application/json

[
  {
    "alertId": "40384093843",
    "pushTime": "2025-01-01T19:00:02+08:00",
    "videoUrl": "https://example.com/video.mp4"
  }
]
```

**Formats**: mp4, avi, wmv, rmvb

**Response**:
```json
{
  "code": 10000,
  "msg": "success"
}
```

---

### 5. Update Alert Status (18.5HW-GD-005)
```http
POST /alertsHandlingStatus
Content-Type: application/json

[
  {
    "alertId": "40384093843",
    "alertStatus": 2,
    "pushTime": "2025-01-01T19:00:02+08:00",
    "handleTime": "2025-01-01T19:00:02+08:00"
  }
]
```

**Status**: 0 (Unprocessed), 1 (Processing), 2 (Processed)

**Note**: `handleTime` required when status = 2

**Response**:
```json
{
  "code": 10000,
  "msg": "success"
}
```

---

## Error Response Format
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

## Common Error Codes
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (missing/invalid token)
- `404` - Not Found (resource doesn't exist)
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

## Testing with cURL

### Push Device
```bash
curl -X POST "https://domain/api/v1.0.0/measurementTypes/Confined_Space/devices" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[{
    "cicSiteId": 1000000001,
    "deviceSn": "TEST001",
    "deviceName": "Test Device",
    "spaceName": "Test Space",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "locationType": 1
  }]'
```

### Push Measurement
```bash
curl -X POST "https://domain/api/v1.0.0/measurementTypes/Confined_Space/measurements" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[{
    "cicSiteId": 1000000001,
    "deviceSn": "TEST001",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "measurement": {
      "type": "temperature",
      "dataType": "Number",
      "value": "25.5",
      "unit": "°C"
    }
  }]'
```

### Push Alert
```bash
curl -X POST "https://domain/api/v1.0.0/measurementTypes/Confined_Space/alerts" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[{
    "cicSiteId": 1000000001,
    "deviceSn": "TEST001",
    "deviceName": "Test Device",
    "pushTime": "2025-01-05T05:15:37+08:00",
    "alertId": "ALERT001",
    "alertLevel": 1,
    "alertType": 1,
    "alertMessage": {
      "en-HK": "Temperature Alert",
      "zh-HK": "溫度警報",
      "zh-CN": "温度警报"
    },
    "alertTime": "2025-01-05T05:15:37+08:00",
    "alertNum": 35.5,
    "thresholdMax": 30.0
  }]'
```

## Tips

1. **Organization IDs**: Either `siteId` or `cicSiteId` is required (or both)
2. **Timestamps**: Use ISO 8601 format (e.g., `2025-01-06T14:40:16+08:00`)
3. **Batch Operations**: All endpoints accept arrays for batch processing
4. **Device Registration**: Register devices before pushing measurements
5. **Alert Languages**: Always provide all three language variants
6. **Video URLs**: Must be accessible URLs (http/https)
7. **Status Updates**: `handleTime` is mandatory for processed status

## Integration Workflow

```
1. Register Device → POST /devices
2. Push Measurements → POST /measurements (continuous)
3. Alert Generated → POST /alerts (when threshold breached)
4. Attach Video → POST /alertsVideo (optional)
5. Update Status → POST /alertsHandlingStatus (when resolved)
```

## Rate Limits
- Default: 500 requests/second per IP
- Adjust in environment configuration if needed

## Support
For detailed documentation, see:
- `src/modules/confined-space-monitoring/README.md`
- `CONFINED_SPACE_MONITORING_IMPLEMENTATION_SUMMARY.md`

