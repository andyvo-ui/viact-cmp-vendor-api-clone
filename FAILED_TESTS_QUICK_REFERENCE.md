# Failed Test Cases - Quick Reference

## Summary Table

| # | Test ID | Summary | Expected | Actual | Severity | Bug? | Subtask |
|---|---------|---------|----------|---------|----------|------|---------|
| 1 | TC-05 | Non-existent Client ID | 404 | 500 | MEDIUM | ✓ | VIA-2 |
| 2 | TC-196 | Invalid URL Format (Alert Media) | 400 | 200 | HIGH | ✓ | VIA-3, VIA-8 |
| 3 | TC-197 | Duplicate Entry (Alert Media) | 400 | 200 | MEDIUM | ✓ | VIA-4 |
| 4 | TC-202 | Duplicate Device SN (AI) | 400 | 200 | HIGH | ✓ | VIA-10 |
| 5 | TC-205 | Invalid Stream URL (AI) | 400 | 200 | HIGH | ✓ | VIA-8 |
| 6 | TC-212 | Missing Spatial Data (Confined) | 400 | 200 | HIGH | ✓ | VIA-11 |
| 7 | TC-213 | Invalid Site ID (Confined) | 400 | 200 | **CRITICAL** | ✓ | VIA-5 |
| 8 | TC-214 | Invalid Image URL (Confined) | 400 | 200 | HIGH | ✓ | VIA-8 |
| 9 | TC-216 | Duplicate SN (Confined) | 400 | 200 | HIGH | ✓ | VIA-10 |
| 10 | TC-217 | Valid Lock Registration REJECTED | 200 | 400 | **CRITICAL** | ✓ | VIA-7 |
| 11 | TC-218 | State Tracking REJECTED | 200 | 400 | **CRITICAL** | ✓ | VIA-7 |
| 12 | TC-219 | Coordinate Accuracy REJECTED | 200 | 400 | **CRITICAL** | ✓ | VIA-7 |
| 13 | TC-220 | Bulk Import REJECTED | 200 | 400 | **CRITICAL** | ✓ | VIA-7 |
| 14 | TC-229 | Missing Required Fields (Scaffold) | 400 | 200 | **CRITICAL** | ✓ | VIA-6 |
| 15 | TC-231 | Invalid Date Format (Scaffold) | 400 | 200 | HIGH | ✓ | VIA-9 |
| 16 | TC-232 | Duplicate Device SN (Scaffold) | 400 | 200 | HIGH | ✓ | VIA-10 |
| 17 | TC-238 | Missing Required Field (Smart) | 400 | 200 | **CRITICAL** | ✓ | VIA-6 |
| 18 | TC-239 | Duplicate SN (Smart) | 400 | 200 | HIGH | ✓ | VIA-10 |
| 19 | TC-240 | Invalid Date Format (Smart) | 400 | 200 | HIGH | ✓ | VIA-9 |
| 20 | TC-241 | Worker ID Constraint (Smart) | 400 | 200 | HIGH | ✓ | VIA-11 |
| 21 | TC-245 | Missing Machine Info (Tower) | 400 | 200 | HIGH | ✓ | VIA-11 |
| 22 | TC-246 | Invalid Machine Type (Tower) | 400 | 200 | HIGH | ✓ | VIA-11 |
| 23 | TC-247 | Duplicate Machine ID (Tower) | 400 | 200 | HIGH | ✓ | VIA-10 |
| 24 | TC-248 | Malformed Stream URL (Tower) | 400 | 200 | HIGH | ✓ | VIA-8 |
| 25 | TC-252 | Missing Machine Info (Mobile) | 400 | 200 | HIGH | ✓ | VIA-11 |
| 26 | TC-253 | Invalid Machine Type (Mobile) | 400 | 200 | HIGH | ✓ | VIA-11 |
| 27 | TC-254 | Duplicate Machine ID (Mobile) | 400 | 200 | HIGH | ✓ | VIA-10 |
| 28 | TC-255 | Malformed Stream URL (Mobile) | 400 | 200 | HIGH | ✓ | VIA-8 |
| 29 | TC-259 | Invalid Date Format (MEWP) | 400 | 200 | HIGH | ✓ | VIA-9 |
| 30 | TC-261 | Cross-Site Assignment (MEWP) | 400 | 200 | **CRITICAL** | ✓ | VIA-5 |
| 31 | TC-265 | Duplicate Device SN (Update) | 400 | 200 | HIGH | ✓ | VIA-10 |
| 32 | TC-267 | Invalid Stream URL (Update) | 400 | 200 | HIGH | ✓ | VIA-8 |

## Analysis Summary

**Total Failed**: 32 test cases  
**All are bugs**: 32 (100%)  
**Not bugs**: 0 (0%)

### By Severity
- **CRITICAL**: 6 cases (security + blocking bugs)
- **HIGH**: 25 cases (data integrity + validation)
- **MEDIUM**: 1 case (error handling)

### By Category
- **Security (Authorization)**: 2 cases - TC-213, TC-261
- **Validation Logic Bugs**: 4 cases - TC-217, TC-218, TC-219, TC-220
- **Required Field Validation**: 3 cases - TC-212, TC-229, TC-238
- **URL Validation**: 7 cases - TC-196, TC-205, TC-214, TC-248, TC-255, TC-267
- **Date Format Validation**: 4 cases - TC-231, TC-240, TC-259
- **Duplicate Detection**: 7 cases - TC-197, TC-202, TC-216, TC-232, TC-239, TC-247, TC-254, TC-265
- **Enum Validation**: 2 cases - TC-246, TC-253
- **Other Validations**: 2 cases - TC-241, TC-245, TC-252
- **Error Handling**: 1 case - TC-05

## Justification: Why All Are Bugs

### No False Positives Because:

1. **Specification Compliance**
   - All expectations match CIC SSSS API Framework Baseline v0.12
   - Section 2.4 requires ISO 8601 date format
   - Section 2.2 requires proper OAuth authorization
   - Appendix B defines required fields per device type

2. **Security Requirements**
   - Multi-tenant systems must enforce site isolation
   - OAuth tokens must be checked for resource access

3. **Data Integrity**
   - Unique constraints (deviceSn, machineId) must be enforced
   - Required fields must be validated before database insert

4. **REST API Standards**
   - URL fields must validate URL format
   - Enum fields must validate against allowed values
   - Error codes must match HTTP semantics (404 vs 500)

5. **Validation Logic**
   - TC-217-220 provide VALID data per spec but are rejected
   - This is a clear logic error in conditional validation

## Recommended Action

1. **DO NOT** mark any of these as "not a bug" or "expected behavior"
2. **DO** implement all fixes according to the 10 subtasks created
3. **DO** prioritize CRITICAL security and blocking bugs first
4. **DO** coordinate with QC for regression testing after Phase 1

---

**Conclusion**: All 32 failed test cases are confirmed genuine bugs requiring fixes. QC test expectations are correct and align with API specifications.
