# Complete Failed Test Cases Analysis - All 54 Cases

## CORRECTED Summary

**Total Test Cases**: 271
- **Passed**: 215 (79.3%)
- **Failed**: 54 (19.9%) ← CORRECT COUNT
- **Not Tested/TBD**: 2 (0.7%)

You were RIGHT - there are **54 failed test cases**, not 32!

## Why I Missed 22 Cases Initially

The 22 additional failed cases (rows 321-368) are for the **PATCH /api/v1/devices/{deviceSn}** endpoint testing device updates across different device types. They don't have TC- IDs in the Excel but are distinct test scenarios.

---

## All 54 Failed Test Cases Breakdown

### Group A: POST /api/v1/oauth/token (1 case)

1. **TC-05** (Row 17): Non-existent Client ID
   - Expected: 404, Actual: 500
   - **Bug Type**: Error handling

---

### Group B: POST /api/v1/alerts/medias (2 cases)

2. **TC-196** (Row 233): Invalid URL Format
3. **TC-197** (Row 234): Duplicate Entry
   - Both Expected: 400, Actual: 200
   - **Bug Type**: Input validation

---

### Group C: POST /api/v1/devices - AI Monitoring (2 cases)

4. **TC-202** (Row 241): Duplicate Device SN
5. **TC-205** (Row 244): Invalid Stream URL
   - Both Expected: 400, Actual: 200
   - **Bug Type**: Validation

---

### Group D: POST /api/v1/devices - Confined Space (4 cases)

6. **TC-212** (Row 252): Missing Spatial Data
7. **TC-213** (Row 253): Invalid Site ID (SECURITY)
8. **TC-214** (Row 254): Invalid Image URL
9. **TC-216** (Row 256): Duplicate SN
   - All Expected: 400, Actual: 200
   - **Bug Type**: Validation + Authorization

---

### Group E: POST /api/v1/devices - Lock-Key (4 cases)

10. **TC-217** (Row 258): Valid Lock Registration REJECTED
11. **TC-218** (Row 259): State Tracking REJECTED
12. **TC-219** (Row 260): Coordinate Accuracy REJECTED
13. **TC-220** (Row 261): Bulk Import REJECTED
    - All Expected: 200, Actual: 400
    - **Bug Type**: Validation logic error (blocking valid requests)

---

### Group F: POST /api/v1/devices - Scaffold Coupler (3 cases)

14. **TC-229** (Row 271): Missing Required Fields
15. **TC-231** (Row 273): Invalid Date Format
16. **TC-232** (Row 274): Duplicate Device SN
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group G: POST /api/v1/devices - Smart Monitoring (4 cases)

17. **TC-238** (Row 281): Missing Required Field
18. **TC-239** (Row 282): Duplicate SN
19. **TC-240** (Row 283): Invalid Date Format
20. **TC-241** (Row 284): Worker ID Constraint
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group H: POST /api/v1/devices - Tower Crane (4 cases)

21. **TC-245** (Row 289): Missing Machine Info
22. **TC-246** (Row 290): Invalid Machine Type
23. **TC-247** (Row 291): Duplicate Machine ID
24. **TC-248** (Row 292): Malformed Stream URL
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group I: POST /api/v1/devices - Mobile Plant (4 cases)

25. **TC-252** (Row 297): Missing Machine Info
26. **TC-253** (Row 298): Invalid Machine Type
27. **TC-254** (Row 299): Duplicate Machine ID
28. **TC-255** (Row 300): Malformed Stream URL
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group J: POST /api/v1/devices - MEWP (2 cases)

29. **TC-259** (Row 305): Invalid Date Format
30. **TC-261** (Row 307): Cross-Site Assignment (SECURITY)
    - Both Expected: 400, Actual: 200
    - **Bug Type**: Validation + Authorization

---

### Group K: PATCH /api/v1/devices/{deviceSn} - General (2 cases with TC-IDs)

31. **TC-265** (Row 313): Duplicate Device SN
32. **TC-267** (Row 315): Invalid Stream URL
    - Both Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group L: PATCH /api/v1/devices/{deviceSn} - Confined Space (4 cases, NO TC-IDs)

33. **(Row 321)**: Missing Spatial Data
34. **(Row 322)**: Invalid Site ID
35. **(Row 323)**: Invalid Image URL  
36. **(Row 325)**: Duplicate SN
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation + Authorization

---

### Group M: PATCH /api/v1/devices/{deviceSn} - Lock-Key (2 cases, NO TC-IDs)

37. **(Row 327)**: State Tracking
38. **(Row 328)**: Coordinate Accuracy
    - Both Expected: 200, Actual: 400
    - **Bug Type**: Validation logic error

---

### Group N: PATCH /api/v1/devices/{deviceSn} - Scaffold Coupler (2 cases, NO TC-IDs)

39. **(Row 336)**: Invalid Date Format
40. **(Row 337)**: Duplicate Device SN
    - Both Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group O: PATCH /api/v1/devices/{deviceSn} - Smart Monitoring (4 cases, NO TC-IDs)

41. **(Row 342)**: Missing Required Field
42. **(Row 343)**: Duplicate SN
43. **(Row 344)**: Invalid Date Format
44. **(Row 345)**: Worker ID Constraint
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group P: PATCH /api/v1/devices/{deviceSn} - Tower Crane (4 cases, NO TC-IDs)

45. **(Row 350)**: Missing Machine Info
46. **(Row 351)**: Invalid Machine Type
47. **(Row 352)**: Duplicate Machine ID
48. **(Row 353)**: Malformed Stream URL
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group Q: PATCH /api/v1/devices/{deviceSn} - Mobile Plant (4 cases, NO TC-IDs)

49. **(Row 358)**: Missing Machine Info
50. **(Row 359)**: Invalid Machine Type
51. **(Row 360)**: Duplicate Machine ID
52. **(Row 361)**: Malformed Stream URL
    - All Expected: 400, Actual: 200
    - **Bug Type**: Validation

---

### Group R: PATCH /api/v1/devices/{deviceSn} - MEWP (2 cases, NO TC-IDs)

53. **(Row 366)**: Invalid Date Format
54. **(Row 368)**: Cross-Site Assignment (SECURITY)
    - Both Expected: 400, Actual: 200
    - **Bug Type**: Validation + Authorization

---

## Analysis: Are All 54 Real Bugs?

### Answer: YES, all 54 are real bugs

The 22 cases without TC- IDs (rows 321-368) are testing the **PATCH endpoint** for device updates. They test the SAME validation issues but for the UPDATE operation instead of CREATE.

**Why they're all bugs**:

1. **POST and PATCH should have same validation** - If POST rejects invalid URLs, PATCH must too
2. **Authorization must work on both endpoints** - Site access control needed for both CREATE and UPDATE
3. **Data integrity applies to updates** - Can't update to duplicate IDs or invalid data
4. **Validation logic errors affect both** - Lock-key coordinate validation bug affects both POST and PATCH

---

## Revised Bug Categories

### CRITICAL (10 cases)
- **Security**: TC-213, TC-261, Row 322, Row 368 (4 cases) - Site authorization bypass
- **Blocking Valid Requests**: TC-217-220, Row 327-328 (6 cases) - Lock-key validation errors

### HIGH (43 cases)
- **Required Fields**: TC-212, TC-229, TC-238, Row 321, Row 342 (5 cases)
- **URL Validation**: TC-196, TC-205, TC-214, TC-248, TC-255, TC-267, Row 323, Row 353, Row 361 (9 cases)
- **Date Format**: TC-231, TC-240, TC-259, Row 336, Row 344, Row 366 (6 cases)  
- **Duplicate Detection**: TC-197, TC-202, TC-216, TC-232, TC-239, TC-247, TC-254, TC-265, Row 325, Row 337, Row 343, Row 352, Row 360 (13 cases)
- **Machine Properties**: TC-245, TC-252, Row 350, Row 358 (4 cases)
- **Enum Validation**: TC-246, TC-253, Row 351, Row 359 (4 cases)
- **Phone Validation**: TC-241, Row 345 (2 cases)

### MEDIUM (1 case)
- **Error Handling**: TC-05 (1 case)

---

## Impact on Subtasks

The existing 10 subtasks (VIA-2 through VIA-11) already cover all issues because:

1. **VIA-5** (Site Authorization) covers all 4 authorization issues (POST + PATCH)
2. **VIA-6** (Required Fields) covers all 5 required field issues (POST + PATCH)
3. **VIA-7** (Lock-key) covers all 6 lock-key validation errors (POST + PATCH)
4. **VIA-8** (URL Validation) covers all 9 URL issues (POST + PATCH + Alerts)
5. **VIA-9** (Date Format) covers all 6 date format issues (POST + PATCH)
6. **VIA-10** (Duplicates) covers all 13 duplicate issues (POST + PATCH)
7. **VIA-11** (Other Validations) covers all remaining validation issues

The fixes for POST endpoint will automatically apply to PATCH endpoint since they share the same DTOs and services.

---

## Conclusion

**All 54 failed test cases are confirmed genuine bugs requiring fixes.**

- 32 test POST /api/v1/devices creation
- 22 test PATCH /api/v1/devices/{deviceSn} updates  
- Same validation logic needed for both endpoints
- All covered by existing 10 subtasks
- No changes needed to the implementation plan
