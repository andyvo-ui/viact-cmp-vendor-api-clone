// ---- Enums ----

export type Coordinate = {
  lng: number;
  lat: number;
};

export enum PermitStatus {
  OPEN = 'open',
  WORK_STARTED = 'work_started',
  CLOSED = 'closed',
  REJECTED = 'rejected',
  REVOKED = 'revoked',
  EXPIRED = 'expired',
  DELETED = 'deleted',
  CANCELLED = 'cancelled',
  EXTENSION = 'extension',
}

export const PermitText: Record<PermitStatus, string> = {
  [PermitStatus.OPEN]: 'Open',
  [PermitStatus.WORK_STARTED]: 'Work Started',
  [PermitStatus.CLOSED]: 'Closed',
  [PermitStatus.REJECTED]: 'Rejected',
  [PermitStatus.REVOKED]: 'Revoked',
  [PermitStatus.EXPIRED]: 'Expired',
  [PermitStatus.DELETED]: 'Deleted',
  [PermitStatus.CANCELLED]: 'Cancelled',
  [PermitStatus.EXTENSION]: 'Extension',
};

export enum PermitUserStatus {
  ISSUED = 'issued',
  RECEIVED = 'received',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
  DELETED = 'deleted',
}

export enum PermitUserTypes {
  ISSUER = 'issuer',
  APPROVER = 'approver',
  RECEIVER = 'receiver',
  VIEWER = 'viewer',
  REVOKER = 'revoker',
  CONFIRMER = 'confirmer',
}

// ---- IPermitConfig ----

export enum PERMIT_INPUT_TYPES {
  TEXT_INPUT = 'TEXT_INPUT',
  SELECT_BOX = 'SELECT_BOX',
  DROPDOWN = 'DROPDOWN',
  DATE = 'DATE',
  TITLE_DESCRIPTION = 'TITLE_DESCRIPTION',
  TABLE = 'TABLE',
  IMAGES_UPLOAD = 'IMAGES_UPLOAD',
  IMAGES_CATEGORY = 'IMAGES_CATEGORY',
  SIGNATURE_SECTION = 'SIGNATURE_SECTION',
}

export interface IPermitFormConfigField {
  field: string;
  label: string;
  order: number;
  component: PERMIT_INPUT_TYPES;
  value: string;
  componentProps: {
    extraProps?: {
      columns?: { titleHead: string; dataType: 'TEXT' | 'TEXT_INPUT' | 'CHECK_BOX' }[];
      rows?: { value: string }[][];
    };
    options?: { label: string; value: string; valueField: boolean }[];
    optionsString?: string;
  };
  disabled: false;
  rules: { isRequired: boolean };
}

export interface IPermitConfig {
  sections: {
    role: PermitUserTypes | 'all_users';
    title: string;
    description: string;
    section: string;
    order: number;
    fields: IPermitFormConfigField[];
    isSignatureSection?: boolean;
  }[];
}

export type PermitFormData = {
  [key: string]:
    | string
    | {
        signatures: {
          name: string;
          job_title: string;
          image_url: string;
          signed_at: string;
          user_id: string;
        }[];
      }
    | { [key: string]: boolean }
    | any;
};

export interface IPermitBoundingBoxMapping {
  fieldId: string;
  type: PERMIT_INPUT_TYPES;
  page: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fontSize?: number;
  description?: string;
  optionValue?: string;
  options?: { value: string; x: number; y: number }[];
}

// ---- IPermitWorkflowSetting ----

export interface IPermitWorkflowSetting {
  is_approver_select_next_recipient?: boolean;
  is_sign_off_required?: boolean;
  is_single_approval_sufficient?: boolean;
  auto_change_to_work_started_when_approved?: boolean;
  auto_closed_when_expired?: boolean;
}

export type IZone = {
  id?: string;
  coordinates: Coordinate[];
  name: string;
  color: string;
};

// ---- Permit Log types ----

export enum PermitLogTypes {
  DELETE_LOG = 'delete_log',
  FILL_IN = 'fill_in',
  SEND_PERMIT = 'send_permit',
  ASSIGN_PERMIT = 'assigned_permit',
  UNASSIGN_PERMIT = 'unassigned_permit',
  CREATE_PERMIT = 'create_permit',
  COMMENT_PERMIT = 'comment_permit',
  STATUS_CHANGED = 'status_changed',
  SET_ACCEPT_STATE = 'set_accept_state',
  ATTACHMENT = 'attachment',
  SEQUENTIAL_APPROVAL_CHANGED = 'sequential_approval_changed',
  CHANGED_VALID_TIME = 'changed_valid_time',
  WEBHOOK = 'webhook',
  EXPIRED = 'expired',
  SIGN = 'sign',
  UNPUBLISH_PERMIT = 'unpublish_permit',
  UPDATE_ZONE = 'update_zone',
  UPDATE_PERMIT = 'update_permit',
  CHANGED_LOCATION = 'changed_location',
  REVOKE = 'revoke',
  CLOSED = 'closed',
  CONFIRM_PERMIT = 'confirm_permit',
  FORM_SUBMISSION = 'form_submission',
  FIELD_ACTION_ADD_TASK = 'field_action_add_task',
  FIELD_ACTION_ADD_NOTE = 'field_action_add_note',
  FIELD_ACTION_ADD_MEDIA = 'field_action_add_media',
  FIELD_ACTION_UPDATE_TASK = 'field_action_update_task',
  FIELD_ACTION_UPDATE_NOTE = 'field_action_update_note',
  FIELD_ACTION_UPDATE_MEDIA = 'field_action_update_media',
  FIELD_ACTION_DELETE = 'field_action_delete',
  AI_AUDIT = 'ai_audit',
  AI_AUDIT_APPROVE_ANYWAY = 'ai_audit_approve_anyway',
}

export enum FieldActionType {
  NOTE = 'note',
  MEDIA = 'media',
  TASK = 'task',
}

export interface NoteContent { text: string; }
export interface MediaContent { file_url: string; file_name: string; file_type: string; file_size: number; }
export interface FieldActionTaskContent { task_id: string; task_name: string; }

export interface FillInPermitLog { fields: string[]; raw?: { field: string; label: string; oldValue: any; newValue: any }[]; }
export interface SendPermitLog { receivers: string[]; }
export interface AssignPermitLog { users: { email: string; user_type: PermitUserTypes; assigned_sections: string[] }[]; }
export interface UnassignPermitLog { users: { email: string; user_type: PermitUserTypes }[]; }
export interface AttachmentPermitLog { file_name: string; size: number; file_url: string; ext: string; }
export interface CreatePermitLog { template_id: string; template_name: string; }
export interface CommentPermitLog { text: string; }
export interface StatusChangedPermitLog { from_status: PermitStatus; to_status: PermitStatus; }
export interface SetAcceptStatePermitLog { is_accepted: boolean; user_type: PermitUserTypes; reason?: string; ai_warning?: string; }
export interface SequentialApprovalChanged { new_mode: boolean; }
export interface SignPermitLog { section_id: string; name: string; job_title: string; image_url: string; signed_at: string; }
export interface UpdatePermitLogs { logs: { type: PermitLogTypes; data: any }[]; }
export interface RevokePermitLog { status: PermitStatus; }
export interface ChangedValidTimePermitLog { valid_start_time: Date; valid_end_time: Date; }
export interface ChangedLocationPermitLog { address: string; }
export interface FormSubmissionPermitLog { is_submitted: boolean; signature?: any; form_data?: Record<string, any>; }
export type FieldActionDeletePermitLog = { field_action_id: string; field_action_type: FieldActionType; content: FieldActionTaskContent | NoteContent | MediaContent; };
