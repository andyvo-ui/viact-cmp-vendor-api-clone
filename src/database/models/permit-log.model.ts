import {
  Table,
  Column,
  Model,
  PrimaryKey,
  ForeignKey,
  DataType,
  HasOne,
} from 'sequelize-typescript';
import { Permit } from './permit.model';
import {
  PermitLogTypes,
  FillInPermitLog,
  SendPermitLog,
  CreatePermitLog,
  CommentPermitLog,
  StatusChangedPermitLog,
  SetAcceptStatePermitLog,
  AssignPermitLog,
  UnassignPermitLog,
  AttachmentPermitLog,
  SequentialApprovalChanged,
  SignPermitLog,
  UpdatePermitLogs,
  RevokePermitLog,
  ChangedValidTimePermitLog,
  ChangedLocationPermitLog,
  FormSubmissionPermitLog,
  FieldActionDeletePermitLog,
  FieldActionTaskContent,
  NoteContent,
  MediaContent,
} from './permit-types';

export { PermitLogTypes };

@Table({
  tableName: 'permit_logs',
  timestamps: false,
})
export class PermitLog extends Model<PermitLog> {
  @PrimaryKey
  @Column
  id: string;

  @ForeignKey(() => Permit)
  @Column
  permit_id: number;

  @Column({ type: DataType.JSON })
  log:
    | FillInPermitLog
    | SendPermitLog
    | CreatePermitLog
    | CommentPermitLog
    | StatusChangedPermitLog
    | SetAcceptStatePermitLog
    | AssignPermitLog
    | UnassignPermitLog
    | AttachmentPermitLog
    | SequentialApprovalChanged
    | SignPermitLog
    | ChangedValidTimePermitLog
    | ChangedLocationPermitLog
    | UpdatePermitLogs
    | RevokePermitLog
    | FormSubmissionPermitLog
    | FieldActionTaskContent
    | NoteContent
    | MediaContent
    | FieldActionDeletePermitLog
    | null;

  @Column
  type: PermitLogTypes;

  @Column
  created_by_id: string;

  @Column
  created_by_email: string;

  @Column
  created_by_name: string;

  @Column
  timestamps: number;

  @HasOne(() => Permit)
  permit: Permit | null;
}
