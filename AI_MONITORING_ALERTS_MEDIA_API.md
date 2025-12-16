# AI Monitoring Alerts Media API

## Overview

The AI Monitoring Alerts Media API (17.4HW-AC-004) enables solution vendors to attach video evidence to existing alerts by providing accessible URLs. It supports bulk uploads for multiple alerts in a single request, linking video evidence (mp4/avi/wmv/rmvb formats) to specific alert IDs with precise ISO 8601 timestamps for audit trail completeness and incident verification.

## Table of Contents

1. [API Endpoint](#api-endpoint)
2. [Request Format](#request-format)
3. [Response Format](#response-format)
4. [Examples](#examples)
5. [Database Schema](#database-schema)
6. [Error Handling](#error-handling)

---

## API Endpoint

### Push Alert Video Data

**Path:** `POST /api/v1.0.0/measurementTypes/AI_Monitoring/alertsMedia`

**Description:** Attach video evidence to existing alerts by providing accessible URLs. Supports bulk uploads for multiple alerts in a single request.

**Authentication:** Bearer Token (OAuth 2.0)

---

## Request Format

### Request Body

The request body must be a **JSON array** of video data objects.

### Video Data Object Schema

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `alertId` | String | Yes | The unique number of the alert | `"40384093843"` |
| `pushTime` | String | Yes | Push Time (ISO 8601) | `"2025-01-01T19:00:02+08:00"` |
| `videoUrl` | String | Yes | Video URL of alert (mp4/avi/wmv/rmvb) | `"https://xxxx.mp4"` |

**Video URL Format:**
- Must be a valid URL
- Must end with one of the following extensions: `.mp4`, `.avi`, `.wmv`, or `.rmvb`
- Query parameters are allowed (e.g., `https://example.com/video.mp4?token=abc123`)

**Behavior:**
- If an alert already has a video URL, the new video will replace the existing one
- The `pushTime` is stored in the `videoUploadedAt` field in the database

---

## Response Format

### Success Response

**HTTP Status Code:** 200 OK

```json
{
  "code": 10000,
  "msg": "success"
}
```

### Error Response

**HTTP Status Code:** 400 Bad Request or 404 Not Found

```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

---

## Examples

### Example 1: Single Alert Video

```bash
curl -X POST http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alertsMedia \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '[
    {
      "alertId": "40384093843",
      "pushTime": "2025-01-01T19:00:02+08:00",
      "videoUrl": "https://xxxx.mp4"
    }
  ]'
```

### Example 2: Multiple Alert Videos - Batch

```bash
curl -X POST http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alertsMedia \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '[
    {
      "alertId": "40384093843",
      "pushTime": "2025-01-01T19:00:02+08:00",
      "videoUrl": "https://example.com/videos/alert1.mp4"
    },
    {
      "alertId": "40384093844",
      "pushTime": "2025-01-01T19:00:02+08:00",
      "videoUrl": "https://example.com/videos/alert2.avi"
    }
  ]'
```

### Example 3: Video URL with Query Parameters

```json
[
  {
    "alertId": "40384093843",
    "pushTime": "2025-01-01T19:00:02+08:00",
    "videoUrl": "https://cdn.example.com/videos/alert.mp4?token=abc123&expires=1234567890"
  }
]
```

### JavaScript Example

```javascript
const pushAlertVideos = async (videos) => {
  const response = await fetch('http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alertsMedia', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${YOUR_ACCESS_TOKEN}`
    },
    body: JSON.stringify(videos)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to push video data: ${error.message}`);
  }

  const result = await response.json();
  return result;
};

// Usage
const videos = [
  {
    alertId: "40384093843",
    pushTime: "2025-01-01T19:00:02+08:00",
    videoUrl: "https://xxxx.mp4"
  },
  {
    alertId: "40384093844",
    pushTime: "2025-01-01T19:00:02+08:00",
    videoUrl: "https://xxxx.mp4"
  }
];

try {
  const result = await pushAlertVideos(videos);
  console.log('Success:', result);
} catch (error) {
  console.error('Error:', error.message);
}
```

### Python Example

```python
import requests
from datetime import datetime

def push_alert_videos(videos, access_token):
    url = 'http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alertsMedia'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {access_token}'
    }
    
    response = requests.post(url, headers=headers, json=videos)
    
    if response.status_code != 200:
        raise Exception(f'Failed to push video data: {response.json()}')
    
    return response.json()

# Usage
videos = [
    {
        "alertId": "40384093843",
        "pushTime": "2025-01-01T19:00:02+08:00",
        "videoUrl": "https://xxxx.mp4"
    },
    {
        "alertId": "40384093844",
        "pushTime": "2025-01-01T19:00:02+08:00",
        "videoUrl": "https://xxxx.mp4"
    }
]

try:
    result = push_alert_videos(videos, YOUR_ACCESS_TOKEN)
    print('Success:', result)
except Exception as e:
    print('Error:', str(e))
```

---

## Database Schema

### Updated Table: `ai_monitoring_device_alerts`

**New Columns Added:**

| Column | Type | Description |
|--------|------|-------------|
| `videoUrl` | VARCHAR(500) | Video URL of alert (mp4/avi/wmv/rmvb) |
| `videoUploadedAt` | DATETIME | Video upload time (ISO 8601) |

**Migration Script:** `init-db/11-add-video-fields-to-ai-monitoring-alerts.sql`

---

## Error Handling

### Common Errors

#### 1. Alert Not Found

**Error Response:**
```json
{
  "statusCode": 404,
  "message": "Alert with alertId 40384093843 not found",
  "error": "Not Found"
}
```

#### 2. Invalid Video URL Format

**Error Response:**
```json
{
  "statusCode": 400,
  "message": [
    "videoUrl must be a valid URL",
    "videoUrl must be a valid URL ending with .mp4, .avi, .wmv, or .rmvb"
  ],
  "error": "Bad Request"
}
```

#### 3. Invalid Timestamp Format

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Invalid pushTime format. Must be ISO 8601 format",
  "error": "Bad Request"
}
```

#### 4. Duplicate Alert IDs in Batch

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Duplicate alertIds found in the batch",
  "error": "Bad Request"
}
```

#### 5. Empty Array

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Request body must be a non-empty array of video data",
  "error": "Bad Request"
}
```

#### 6. Multiple Alerts Not Found

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Alert(s) with alertId(s) 40384093845, 40384093846 not found",
  "error": "Bad Request"
}
```

---

## Notes

1. **Video Replacement:** If an alert already has a video URL, the new video will replace the existing one. The `videoUploadedAt` timestamp is updated to reflect when the new video was uploaded.

2. **Alert Existence:** All alerts referenced by `alertId` must exist in the database. The API will return an error if any alert is not found.

3. **Batch Processing:** Multiple alerts can be updated in a single request. All validation is performed before any updates are made to ensure data consistency.

4. **Video URL Validation:** 
   - Must be a valid URL
   - Must end with `.mp4`, `.avi`, `.wmv`, or `.rmvb` (case-insensitive)
   - Query parameters are allowed

5. **Timestamp Format:** All timestamps must be in ISO 8601 format (e.g., `2025-01-01T19:00:02+08:00`).

6. **Duplicate Prevention:** Duplicate `alertId` values in the same batch request are not allowed.

---

## Related APIs

- [AI Monitoring Alerts API](./AI_MONITORING_ALERTS_API.md) - 17.3HW-AC-003 Push alerts data
- [AI Monitoring Devices API](./AI_MONITORING_DEVICES_API.md) - 17.1HW-AC-001 Push devices data

---

## Implementation Details

**Controller:** `src/ai-monitoring/controllers/ai-monitoring-alerts-media.controller.ts`

**Service:** `src/ai-monitoring/services/ai-monitoring-alerts.service.ts`

**DTO:** `src/ai-monitoring/dto/push-alert-video.dto.ts`

**Model:** `src/database/models/ai-monitoring-alert.model.ts`

**Migration:** `init-db/11-add-video-fields-to-ai-monitoring-alerts.sql`

---

**Last Updated:** December 15, 2025

