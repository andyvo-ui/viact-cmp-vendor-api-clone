import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  PrimaryKey,
  AutoIncrement,
  Index,
} from 'sequelize-typescript';

/**
 * Stores audit/activity logs submitted by the front-end client.
 * Maps to the `frontend_logs` table.
 *
 * In ECMP the matching route is POST /api/logger (no dedicated table was found;
 * this table is created fresh in CMP). The siteId field stores the company_code
 * (ECMP convention) using the authenticated user's siteId.
 */
@Table({
  tableName: 'frontend_logs',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    { fields: ['company_code', 'type'], name: 'idx_frontend_logs_site_type' },
    { fields: ['created_at'], name: 'idx_frontend_logs_created_at' },
  ],
})
export class FrontendLog extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER.UNSIGNED,
    allowNull: false,
  })
  id: number;

  /**
   * Tenant identifier. Stored as `company_code` in DB to match ECMP convention.
   * Populated from `user.siteId` on every write.
   */
  @Index
  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    field: 'company_code',
  })
  siteId: string;

  /**
   * Log category, e.g. "comment_editing", "status_editing", "zone_editing".
   */
  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  type: string;

  /** The action performed, e.g. "create", "update", "delete". */
  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  action: string | null;

  /** Detection / alert UUID associated with this log entry. */
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    field: 'detection_id',
  })
  detectionId: string | null;

  /** Human-readable alert sequence number (seq_no in ECMP). */
  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    field: 'alert_id',
  })
  alertId: string | null;

  /** Previous value (used for status_editing logs). */
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    field: 'from_value',
  })
  from: string | null;

  /** New value (used for status_editing logs). */
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    field: 'to_value',
  })
  to: string | null;

  /** Comment text (used for comment_editing logs). */
  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  comment: string | null;

  /** AI engine name (used for zone_editing logs). */
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  engine: string | null;

  /** Camera / monitor ID (used for zone_editing logs). */
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    field: 'camera_id',
  })
  cameraId: string | null;

  /** Username of the user who performed the action (populated server-side). */
  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    field: 'created_by',
  })
  createdBy: string | null;

  @CreatedAt
  @Column({ field: 'created_at' })
  createdAt: Date;
}
