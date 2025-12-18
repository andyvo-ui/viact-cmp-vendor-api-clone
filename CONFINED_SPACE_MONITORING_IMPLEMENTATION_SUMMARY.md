# Confined Space Monitoring Implementation Summary

## Overview

This document summarizes the implementation of the Confined Space Monitoring module for the CIC SSSS API baseline (Module 18 - Gas Sensor).

## API Endpoints Implemented

### 18.1HW-GD-001 - Push Devices Data
- **Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/devices`
- **Function**: Insert/Update device data (upsert by deviceSn)
- **Controller**: `ConfinedSpaceDevicesController`
- **Service**: `ConfinedSpaceDevicesService.upsertDevices()`
- **Model**: `ConfinedSpaceDevice`

### 18.2HW-GD-002 - Push Measurements Data
- **Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/measurements`
- **Function**: Insert measurement data in batch
- **Controller**: `ConfinedSpaceMeasurementsController`
- **Service**: `ConfinedSpaceMeasurementsService.createBatch()`
- **Model**: `ConfinedSpaceMeasurement`
- **Measurement Types**: temperature, o2, pm10, pm25, humidity, h2s, co, co2, ch4, lel, illuminance, windSpeed, onlineStatus, location

### 18.3HW-GD-003 - Push Alerts Data
- **Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/alerts`
- **Function**: Insert alert data in batch
- **Controller**: `ConfinedSpaceAlertsController`
- **Service**: `ConfinedSpaceAlertsService.createBatch()`
- **Model**: `ConfinedSpaceAlert`

### 18.4HW-GD-004 - Push Alert Video Info
- **Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/alertsVideo`
- **Function**: Attach video evidence to existing alerts
- **Controller**: `ConfinedSpaceAlertsController.pushAlertVideo()`
- **Service**: `ConfinedSpaceAlertsService.updateAlertsVideo()`

### 18.5HW-GD-005 - Push Alert Handling Status (Optional)
- **Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/alertsHandlingStatus`
- **Function**: Update alert handling status in batch
- **Controller**: `ConfinedSpaceAlertsController.updateAlertHandlingStatus()`
- **Service**: `ConfinedSpaceAlertsService.updateHandlingStatus()`

### 18.6HW-GD-006 - Query Devices Data (Optional)
- **Status**: Not implemented (optional endpoint)

## Implementation Highlights

### 1. Batch Operations with bulkInsert
All batch operations use Sequelize's `bulkCreate()` method for optimal performance instead of looping through records one by one.

**Example from ConfinedSpaceMeasurementsService:**
```typescript
await this.measurementModel.bulkCreate(resolvedMeasurements);
```

**Example from ConfinedSpaceAlertsService:**
```typescript
return this.alertModel.bulkCreate(resolvedAlerts);
```

### 2. cicSiteId Resolution Logic
All services implement a `resolveOrganizationIds()` method that:
- Accepts either `siteId` or `cicSiteId` (at least one required)
- Automatically resolves the missing ID from the organizations table
- Validates that `cicSiteId` is not null in the organization
- Throws appropriate error if organization doesn't have a `cicSiteId`

**Implementation Pattern:**
```typescript
private async resolveOrganizationIds(
  siteId: string | undefined,
  cicSiteId: number | undefined,
): Promise<{ siteId: string; cicSiteId: number }> {
  if (!siteId && !cicSiteId) {
    throw new BadRequestException('Either siteId or cicSiteId is required');
  }

  let finalSiteId: string | undefined = siteId;
  let finalCicSiteId: number | undefined = cicSiteId;

  if (siteId) {
    const organization = await this.organizationsService.findOne(siteId);
    if (!organization.cicSiteId) {
      throw new BadRequestException(
        `Organization with siteId '${siteId}' does not have a cicSiteId`,
      );
    }
    if (!finalCicSiteId) {
      finalCicSiteId = organization.cicSiteId;
    }
  }

  if (cicSiteId) {
    const organization = await this.organizationsService.findByCicSiteId(cicSiteId);
    if (!finalSiteId) {
      finalSiteId = organization.siteId;
    }
  }

  if (!finalCicSiteId) {
    throw new BadRequestException('Unable to resolve cicSiteId');
  }

  return { siteId: finalSiteId!, cicSiteId: finalCicSiteId };
}
```

### 3. SOLID Principles Applied

#### Single Responsibility Principle (SRP)
- Each service handles only one model/entity
- Controllers only handle HTTP concerns
- Services contain all business logic
- Separate concerns: validation, data transformation, database operations

#### Open/Closed Principle (OCP)
- Services extend base functionality through composition
- DTOs can be extended without modifying existing code

#### Dependency Inversion Principle (DIP)
- Services depend on abstractions (OrganizationsService interface)
- Dependency injection used throughout

### 4. DRY (Don't Repeat Yourself) Principles

#### Extracted Common Logic
The `resolveOrganizationIds()` method is used across all services to avoid code duplication for:
- cicSiteId resolution
- Organization validation
- Error handling

#### Reusable Validation
- Batch validation of siteIds, cicSiteIds, and deviceSns
- Common error handling patterns
- Shared DTOs for common data structures

### 5. Clean Code Practices

#### Meaningful Names
- Clear, descriptive variable and function names
- No magic numbers or strings
- Self-documenting code

#### Small Functions
- Each function has a single purpose
- Functions are less than 20 lines where possible
- Private helper methods for complex logic

#### Early Returns and Guard Clauses
```typescript
if (!Array.isArray(alerts) || alerts.length === 0) {
  throw new BadRequestException('Request body must be a non-empty array of alerts');
}
```

#### Comprehensive Error Handling
- Specific error messages for different failure scenarios
- Proper HTTP status codes
- Validation at multiple levels (DTO, service, database)

## Database Schema

### Tables Created

1. **confined_space_devices**
   - Stores device registration data
   - Unique constraint on `deviceSn`
   - Indexes on `siteId`, `cicSiteId`, `pushTime`

2. **confined_space_measurements**
   - Stores real-time measurement data
   - Indexes on `deviceSn`, `siteId`, `cicSiteId`, `pushTime`, `measurementType`

3. **confined_space_alerts**
   - Stores alert data with video and handling status
   - Unique constraint on `alertId`
   - Indexes on `deviceSn`, `siteId`, `cicSiteId`, `alertTime`, `alertLevel`, `alertStatus`

### Migration Files

- `15-create-confined-space-devices-table.sql`
- `16-create-confined-space-measurements-table.sql`
- `17-create-confined-space-alerts-table.sql`

## File Structure

```
src/modules/confined-space-monitoring/
├── controllers/
│   ├── confined-space-devices.controller.ts
│   ├── confined-space-alerts.controller.ts
│   └── confined-space-measurements.controller.ts
├── services/
│   ├── confined-space-devices.service.ts
│   ├── confined-space-alerts.service.ts
│   └── confined-space-measurements.service.ts
├── dto/
│   ├── upsert.device.param.dto.ts
│   ├── push.alert.param.dto.ts
│   ├── push.measurement.param.dto.ts
│   ├── push.alert-video.param.dto.ts
│   ├── update.alert-handling-status.param.dto.ts
│   └── ... (other DTOs)
└── confined-space-monitoring.module.ts

src/database/models/
├── confined-space-device.model.ts
├── confined-space-alert.model.ts
└── confined-space-measurement.model.ts
```

## Module Registration

The module has been registered in:
- `src/app.module.ts` - Added to imports array
- `src/database/database.module.ts` - Models registered with Sequelize

## Key Features

### 1. Batch Processing
All endpoints accept arrays and process them efficiently using `bulkCreate()`.

### 2. Automatic cicSiteId Resolution
System automatically resolves `cicSiteId` from `siteId` and vice versa.

### 3. Comprehensive Validation
- DTO-level validation using class-validator
- Service-level business logic validation
- Database-level constraint validation

### 4. Multilingual Support
Alert messages support three languages:
- en-HK (English Hong Kong)
- zh-HK (Traditional Chinese Hong Kong)
- zh-CN (Simplified Chinese)

### 5. Video Evidence Support
Alerts can be linked to video evidence with upload timestamps.

### 6. Alert Status Tracking
Three-state alert handling status:
- 0: Unprocessed
- 1: Processing
- 2: Processed

## Testing Recommendations

1. **Unit Tests**
   - Test cicSiteId resolution logic
   - Test batch validation
   - Test error handling

2. **Integration Tests**
   - Test full API endpoints
   - Test database operations
   - Test organization validation

3. **E2E Tests**
   - Test complete workflows
   - Test batch operations with large datasets
   - Test error scenarios

## Performance Considerations

1. **Bulk Operations**: Using `bulkCreate()` instead of individual inserts
2. **Database Indexes**: Proper indexes on frequently queried fields
3. **Validation Caching**: Batch validation to minimize database queries
4. **Connection Pooling**: Configured in DatabaseModule

## Security Considerations

1. **Authentication**: Bearer token authentication (@ApiBearerAuth)
2. **Input Validation**: Comprehensive DTO validation
3. **SQL Injection Prevention**: Sequelize ORM parameterized queries
4. **Rate Limiting**: ThrottlerGuard configured globally

## Compliance

This implementation follows:
- CIC SSSS API baseline 251008_v1.3 specification
- NestJS best practices
- TypeScript strict mode
- SOLID principles
- DRY principles
- Clean code guidelines

## Next Steps

1. Implement optional 18.6HW-GD-006 Query Devices API if needed
2. Add comprehensive unit tests
3. Add E2E tests
4. Performance testing with large batches
5. Load testing for production readiness


