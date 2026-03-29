import {
  Table,
  Column,
  Model,
  CreatedAt,
  UpdatedAt,
  PrimaryKey,
  ForeignKey,
  HasOne,
  DeletedAt,
  DataType,
} from 'sequelize-typescript';
import * as _ from 'lodash';
import { Company } from './company.model';
import { PermitCategory } from './permit-category.model';
import {
  IPermitConfig,
  PERMIT_INPUT_TYPES,
  PermitFormData,
  IPermitBoundingBoxMapping,
  IPermitWorkflowSetting,
} from './permit-types';

@Table({
  tableName: 'permit_templates',
  timestamps: true,
})
export class PermitTemplate extends Model<PermitTemplate> {
  @PrimaryKey
  @Column
  id: string;

  @Column
  name: string;

  @Column
  desc: string;

  @HasOne(() => PermitCategory, { constraints: false })
  category: PermitCategory | null;

  @ForeignKey(() => PermitCategory)
  @Column
  category_id: string;

  @Column
  language: string;

  @Column({ type: DataType.JSON })
  form_config: IPermitConfig;

  @HasOne(() => Company, { constraints: false })
  company: Company | null;

  @ForeignKey(() => Company)
  @Column
  company_code: string;

  @Column
  pdf_template_url: string | null;

  @Column({ type: DataType.JSON })
  pdf_bounding_box_mapping: IPermitBoundingBoxMapping[] | null;

  @CreatedAt
  @Column
  created_at: Date;

  @UpdatedAt
  @Column
  updated_at: Date;

  @Column
  deleted_by: string | null;

  @DeletedAt
  @Column
  deleted_at?: Date;

  @Column({ type: DataType.JSON })
  workflow_setting: IPermitWorkflowSetting;

  getFormDataDefaults(): PermitFormData {
    const allFields = _.flatMap(this.form_config.sections, (s) => s.fields);
    return (
      allFields?.reduce((acc, input) => {
        if (input.component === PERMIT_INPUT_TYPES.SELECT_BOX) {
          const optionValues = input.componentProps?.options?.reduce(
            (acc2: any, option: any) => ({ ...acc2, [option.value]: option?.valueField }),
            {},
          );
          return { ...acc, ...optionValues };
        }
        if (input.component === PERMIT_INPUT_TYPES.TABLE)
          return { ...acc, [input.field]: { rows: input.componentProps?.extraProps?.rows } };
        return { ...acc, [input.field]: input?.value || null };
      }, {}) || {}
    );
  }
}
