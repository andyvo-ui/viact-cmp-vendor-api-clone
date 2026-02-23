# E2E Tests (CIC SSSS API v0.12)

End-to-end tests for Devices, Measurements, and Alerts APIs aligned to the **CIC SSSS API Framework Baseline v0.12**.

## Running E2E Tests

1. Install dependencies from the **project root**: `pnpm install`
2. Run all e2e tests: `pnpm run test:e2e`

Or a single suite:

```bash
pnpm run test:e2e -- test/devices/devices.e2e-spec.ts
```

## Environment

- **OAUTH2_BYPASS**: Set to `true` by `test/setup-e2e.ts` so requests use a fixed test user (`siteId: XPC`, `cicSiteId: 1001`) without a real OAuth2 server.
- **API_PREFIX**: Default `api/v1.0.0`; override with env if needed.
- **Database**: Use a dedicated test DB (e.g. `DB_DATABASE=viact_cmp_test`) so production data is not affected. Run migrations (or sync) before tests.

## Test Data and Cleanup

- All test-created data uses the **`e2e-test`** prefix (e.g. `e2e-test-device-001`, `e2e-test-alert-001`).
- After each run, **cleanup** runs in `afterAll`: all records with `deviceSn` or `alertId` starting with `e2e-test` are deleted (measurements → alerts → devices order).
- This keeps runs idempotent and avoids leaking test data.

## Suites

| Suite | Path | Description |
|-------|------|-------------|
| Devices | `test/devices/devices.e2e-spec.ts` | Device-001 (add single + bulk 25), Device-002 (update), Device-003 (delete), auth, validation, payload limit, siteId scoped |
| Measurements | `test/measurements/measurements.e2e-spec.ts` | Device-first setup, then Measurement-001 (add single + bulk 25), auth, validation, payload limit, siteId scoped |
| Alerts | `test/alerts/alerts.e2e-spec.ts` | Device-first setup, then Alert-001 (add single + bulk 25), Alert-002 (update), Alert-003 (medias), auth, validation, payload limit, siteId scoped |

## CIC Mapping

- **Response format**: Success responses assert `code: 10000`, `msg: 'success'`, and optional `data` / `alertIds` per CIC §2.11.
- **Errors**: 4xx tests assert HTTP status and body `code` and `msg` (CIC §2.12, Appendix K).
- **Payload limit**: 413 and `code: 10101` when body exceeds 10 MB (CIC §2.8).
- **Site scoping**: Data is scoped by authenticated user `siteId` / `cicSiteId` (CIC §2.13).

## Troubleshooting

- **`jest: command not found`**: Run from the project root after `pnpm install` so `node_modules/.bin` is on PATH when the script runs.
- **`Module ts-jest in the transform option was not found`**: Install dependencies from the project root: `pnpm install`. Then run `pnpm run test:e2e` again.
- **`Cannot find module '@nestjs/config'`**: The package may be missing or corrupt (e.g. pnpm store folder has no `package.json`). From the project root run `pnpm install` (or remove `node_modules` and run again). Then run `pnpm run build` to confirm the app compiles before running e2e.
- **No tests found**: The Jest config is `jest-e2e.json` in the project root; `testMatch` is `**/*.e2e-spec.ts`. Run `pnpm run test:e2e` from the project root.
