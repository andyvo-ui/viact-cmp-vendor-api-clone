import {
  Table,
  Column,
  Model,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  ForeignKey,
  DataType,
  HasOne,
  HasMany,
  Index,
} from 'sequelize-typescript';
import * as _ from 'lodash';
import { Company } from './company.model';
import { PermitCategory } from './permit-category.model';
import { ObjectMapping } from './object-mapping.model';
import { PermitUser } from './permit-user.model';
import { PermitLog } from './permit-log.model';
import { PermitAiSummary } from './permit-ai-summary.model';
import {
  Coordinate,
  PermitStatus,
  PermitText,
  PermitUserTypes,
  IPermitConfig,
  IPermitFormConfigField,
  PERMIT_INPUT_TYPES,
  PermitFormData,
  IPermitBoundingBoxMapping,
  IPermitWorkflowSetting,
  IZone,
} from './permit-types';

export { Coordinate, PermitStatus, PermitText };

const SIGN_OFF_SECTION_ID = 'sign_off';
const PERMIT_SYSTEM_SUPER_APPROVER = 'permit_super_approver';

@Table({
  tableName: 'permits',
  timestamps: true,
})
export class Permit extends Model<Permit> {
  @ForeignKey(() => ObjectMapping)
  @ForeignKey(() => PermitUser)
  @ForeignKey(() => PermitLog)
  @PrimaryKey
  @Column({ type: DataType.INTEGER, autoIncrement: true })
  id: number;

  @Index
  @Column({ defaultValue: 1 })
  version: number;

  @Column
  pId: string;

  @Column
  name: string;

  @Column
  desc: string;

  @Column
  template_id: string;

  @HasOne(() => PermitCategory, { constraints: false })
  category: PermitCategory | null;

  @ForeignKey(() => PermitCategory)
  @Column
  category_id: string;

  @ForeignKey(() => Company)
  @Column
  company_code: string;

  @HasOne(() => Company, { constraints: false })
  company: Company | null;

  @HasOne(() => PermitAiSummary)
  permit_ai_summary: PermitAiSummary | null;

  @HasMany(() => PermitUser)
  users: PermitUser[];

  @HasOne(() => PermitUser)
  me: PermitUser;

  @HasMany(() => PermitLog)
  public permit_logs: PermitLog[] | null;

  @Column
  valid_start_time: Date;

  @Column
  valid_end_time: Date;

  @Column
  language: string;

  @Column
  enabled_sequential_approval: boolean;

  @Column({
    type: DataType.ENUM(...Object.values(PermitStatus)),
  })
  status: PermitStatus;

  @Column
  address: string;

  @Column
  is_draft: boolean;

  @Column({ type: DataType.JSON })
  zones: IZone[];

  @Column({ type: DataType.JSON })
  form_config: IPermitConfig;

  @Column({ type: DataType.JSON })
  form_data: PermitFormData;

  @Column
  pdf_template_url: string | null;

  @Column({ type: DataType.JSON })
  pdf_bounding_box_mapping: IPermitBoundingBoxMapping[] | null;

  @Column
  revoked_at: Date | null;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;

  @Column
  created_by: string;

  @Column
  file_url: string;

  @Column({ type: DataType.JSON })
  workflow_setting: IPermitWorkflowSetting;

  get qrCodeURL() {
    const data = this.file_url
      ? this.file_url
      : `${process.env.WEBSITE_URL || ''}/permit-system/${this.id}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(data)}`;
  }

  canFillInForm(userId: string): boolean {
    if (!this['users']?.length) throw new Error(`The users in permit is empty`);
    return (
      this['users'].findIndex(
        (e: any) =>
          e.user_id.toLowerCase() === userId.toLowerCase() &&
          [PermitUserTypes.ISSUER, PermitUserTypes.APPROVER, PermitUserTypes.RECEIVER].includes(e.type),
      ) !== -1
    );
  }

  canUpdatePermit(userId: string): boolean {
    if (!this['users']?.length) throw new Error(`The users in permit is empty`);
    return (
      this['users'].findIndex(
        (e: any) =>
          e.user_id.toLowerCase() === userId.toLowerCase() &&
          [PermitUserTypes.ISSUER, PermitUserTypes.APPROVER].includes(e.type),
      ) !== -1
    );
  }

  canAssignUser(userId: string): boolean {
    if (!this['users']?.length) throw new Error(`The users in permit is empty`);
    return (
      this['users'].findIndex(
        (e: any) =>
          e.user_id.toLowerCase() === userId.toLowerCase() &&
          [PermitUserTypes.ISSUER, PermitUserTypes.APPROVER].includes(e.type),
      ) !== -1
    );
  }

  canSign(userId: string, sectionId: string, role: string): boolean {
    const myUserTypes = this.getUserTypes(userId);
    if (!myUserTypes.length && role !== PERMIT_SYSTEM_SUPER_APPROVER) return false;

    const section = this.form_config.sections.find(
      (s) => s.section === sectionId && s.isSignatureSection,
    );
    if (!section) return false;
    if (
      section.role !== 'all_users' &&
      !myUserTypes.includes(section.role as PermitUserTypes) &&
      role !== PERMIT_SYSTEM_SUPER_APPROVER
    )
      return false;

    if (this.form_data[sectionId]?.signatures && Array.isArray(this.form_data[sectionId]?.signatures)) {
      const signed = (this.form_data[sectionId] as any).signatures.find((s: any) => s.user_id === userId);
      if (signed) return false;
    }
    return true;
  }

  sign(
    userId: string,
    sectionId: string,
    signature: { name: string; job_title: string; image_url: string },
    action: 'fill_form' | 'publish' | 'approve' | 'reject' | 'revoke' | 'confirm' | 'read' | 'edit_permit' = 'fill_form',
  ): { name: string; job_title: string; image_url: string; user_id: string; signed_at: string } {
    if (!this.form_data[sectionId] || !(this.form_data[sectionId] as any)?.signatures) {
      this.form_data[sectionId] = { signatures: [] };
    }

    const signed_at = new Date().toISOString();
    const signatureAction = { ...signature, user_id: userId, signed_at, action };

    const existing = (this.form_data[sectionId] as any).signatures as any[];
    const alreadySignedIdx = existing.findIndex(
      (s) =>
        s.user_id === userId &&
        (s.action === action ||
          (action === 'approve' && s.action === 'reject') ||
          (action === 'reject' && s.action === 'approve')),
    );

    if (action === 'fill_form' || alreadySignedIdx === -1) {
      existing.push(signatureAction);
      return signatureAction;
    }
    if (alreadySignedIdx !== -1) {
      existing[alreadySignedIdx] = signatureAction;
      return signatureAction;
    }
  }

  getUserTypes(userId: string): PermitUserTypes[] {
    if (!this['users']?.length) throw new Error(`The users in permit is empty`);
    return this['users']
      .filter((u: any) => u.user_id.toLowerCase() === userId.toLowerCase())
      .map((u: any) => u.type);
  }

  private normalizeFormData(
    inputTypesByField: Record<string, PERMIT_INPUT_TYPES>,
    formData: PermitFormData,
    signatureSectionIds: string[],
  ): { field: string; value: any }[] {
    return _.keys(formData)
      .filter((field) => {
        if (formData[field] === null) return false;
        if (formData[field] === '') return false;
        if (formData[field] === undefined) return false;
        if (signatureSectionIds.includes(field)) return false;
        if (inputTypesByField[field] === PERMIT_INPUT_TYPES.TABLE) return true;
        if (_.isObject(formData[field])) {
          if (_.isEmpty(formData[field])) return false;
          if (inputTypesByField[field] === PERMIT_INPUT_TYPES.SELECT_BOX) {
            return _.values(formData[field]).some((v) => _.isBoolean(v));
          }
        }
        return true;
      })
      .map((field) => {
        const value = formData[field];
        if (inputTypesByField[field] === PERMIT_INPUT_TYPES.SELECT_BOX) {
          return {
            field,
            value: _.keys(value)
              .filter((k) => (value as any)[k])
              .reduce<{ [key: string]: boolean }>((prev, cur) => {
                prev[cur] = (value as any)[cur];
                return prev;
              }, {}),
          };
        }
        return { field, value: formData[field] };
      });
  }

  findChangedFields(newFormData: PermitFormData): {
    field: string;
    label: string;
    oldValue: any;
    newValue: any;
  }[] {
    const ignoreFields = [SIGN_OFF_SECTION_ID];
    if (!_.isObject(newFormData)) throw new Error(`The form data is not an object`);

    const allFields = _.flatMap(this.form_config.sections, (s) => s.fields);
    const allFieldsById = _.keyBy(allFields, 'field');

    const inputTypesByField = _.reduce<IPermitFormConfigField, Record<string, PERMIT_INPUT_TYPES>>(
      allFields,
      (prev, cur) => {
        prev[cur.field] = cur.component;
        return prev;
      },
      {},
    );

    const signatureSectionIds = this.form_config.sections
      .filter((s) => !!s.isSignatureSection)
      .map((s) => s.section);

    const oldData = this.normalizeFormData(inputTypesByField, this.form_data, signatureSectionIds);
    const newData = this.normalizeFormData(inputTypesByField, newFormData, signatureSectionIds);

    return _.differenceWith(newData, oldData, _.isEqual)
      .map(({ field, value }) => {
        const chunkField = field.split('_');
        if (chunkField.length === 2 && chunkField[1] === 'input') {
          return { field, label: allFieldsById[chunkField[0]]?.label, oldValue: this.form_data[field], newValue: value };
        }
        return { field, label: allFieldsById[field]?.label, oldValue: this.form_data[field], newValue: value };
      })
      .filter((f) => !ignoreFields.includes(f.field));
  }

  isPermitApproved(userReqId: string): boolean {
    if (this.workflow_setting?.is_single_approval_sufficient) return true;
    return this['users']
      .filter((u: any) => u.user_id !== userReqId && u.type === PermitUserTypes.APPROVER)
      .every((u: any) => u.is_accepted);
  }

  parseFormDataOldVersion(): PermitFormData {
    const fields = _.flatMap(this.form_config.sections, (s) => s.fields);
    return _.reduce(
      fields,
      (prev, cur) => {
        if (cur.component === PERMIT_INPUT_TYPES.SELECT_BOX) {
          if (cur.componentProps?.options?.length)
            prev[cur.field] = _.reduce(
              cur.componentProps.options,
              (p, c) => { p[c.value] = c.valueField; return p; },
              {},
            );
          return prev;
        }
        prev[cur.field] = cur.value;
        return prev;
      },
      {},
    );
  }

  addSignOffSectionToFormIfRequired() {
    if (!this.workflow_setting?.is_sign_off_required) return;
    if (!this.form_config) return;

    const signOffSection = {
      section: SIGN_OFF_SECTION_ID,
      isSignatureSection: true,
      title: '',
      order:
        this.form_config.sections.length > 0
          ? this.form_config.sections[this.form_config.sections.length - 1].order + 1
          : 0,
      role: 'all_users' as PermitUserTypes,
      description: '',
      fields: [],
    };
    this.form_config.sections.push(signOffSection);
  }

  isFinalApproval(userReqId: string): boolean {
    if (this.workflow_setting?.is_single_approval_sufficient) return true;
    return this['users']
      .filter((u: any) => u.user_id !== userReqId && u.type === PermitUserTypes.APPROVER)
      .every((u: any) => u.is_accepted);
  }

  isStartTimeOrEndTimeChanged(newValidStartTime?: string, newValidEndTime?: string): boolean {
    if (newValidStartTime && this.valid_start_time.toISOString() !== newValidStartTime) return true;
    if (newValidEndTime && this.valid_end_time.toISOString() !== newValidEndTime) return true;
    return false;
  }
}
