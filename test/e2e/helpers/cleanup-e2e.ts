import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';

const E2E_PREFIX = 'e2e-test';

/**
 * Delete all e2e test data: records with deviceSn or alertId starting with e2e-test.
 * Uses raw SQL so all tables (including those only in feature modules) are cleaned.
 * Order: first delete by alertId (alerts), then by deviceSn (measurements and devices).
 */
export async function cleanupE2eData(app: INestApplication): Promise<void> {
  const sequelize = app.get<Sequelize>(getConnectionToken());
  const dbName =
    (typeof (sequelize as any).getDatabaseName === 'function'
      ? (sequelize as any).getDatabaseName()
      : null) ??
    (sequelize as any).config?.database ??
    (sequelize as any).options?.database ??
    process.env.DB_DATABASE;
  if (!dbName) {
    return;
  }

  const [alertTables] = (await sequelize.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND COLUMN_NAME = 'alertId'`,
    { replacements: [dbName] },
  )) as [{ TABLE_NAME: string }[], unknown];

  for (const row of alertTables ?? []) {
    const table = row.TABLE_NAME;
    await sequelize.query(`DELETE FROM \`${table}\` WHERE alertId LIKE ?`, {
      replacements: [`${E2E_PREFIX}%`],
    });
  }

  const [deviceSnTables] = (await sequelize.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND COLUMN_NAME = 'deviceSn'`,
    { replacements: [dbName] },
  )) as [{ TABLE_NAME: string }[], unknown];

  for (const row of deviceSnTables ?? []) {
    const table = row.TABLE_NAME;
    await sequelize.query(`DELETE FROM \`${table}\` WHERE deviceSn LIKE ?`, {
      replacements: [`${E2E_PREFIX}%`],
    });
  }

  const [epermitTables] = (await sequelize.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND COLUMN_NAME = 'epermitId'`,
    { replacements: [dbName] },
  )) as [{ TABLE_NAME: string }[], unknown];
  for (const r of epermitTables ?? []) {
    const table = r.TABLE_NAME;
    await sequelize.query(`DELETE FROM \`${table}\` WHERE epermitId LIKE ?`, {
      replacements: [`${E2E_PREFIX}%`],
    });
  }

  const [trainingIdTables] = (await sequelize.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND COLUMN_NAME = 'trainingId'`,
    { replacements: [dbName] },
  )) as [{ TABLE_NAME: string }[], unknown];
  for (const r of trainingIdTables ?? []) {
    const table = r.TABLE_NAME;
    await sequelize.query(`DELETE FROM \`${table}\` WHERE trainingId LIKE ?`, {
      replacements: [`${E2E_PREFIX}%`],
    });
  }
}
