/**
 * Get table name with DB_PREFIX
 * Excludes certain tables from prefixing: companies, organizations, company_settings, users_companies
 *
 * @param tableName - Base table name without prefix
 * @returns Table name with prefix if applicable
 */
export function getTableName(tableName: string): string {
  const excludedTables = ['companies', 'organizations', 'company_settings', 'users_companies'];
  
  if (excludedTables.includes(tableName)) {
    return tableName;
  }
  
  const prefix = process.env.DB_PREFIX || 'cic_cmp';
  return prefix ? `${prefix}_${tableName}` : tableName;
}
