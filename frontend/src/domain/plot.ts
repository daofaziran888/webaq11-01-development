import type { EntryRow } from '@/data/types'

export const MODULE = 'plot'
export const ENTITY = '样方记录'
export const NAME = '样方记录'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["样方编号", "植被类型", "覆盖度", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["样方编号", "植被类型", "覆盖度"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认样方记录": "已确认"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function domainSnapshot(rows: EntryRow[]) {
  return {
    module: MODULE,
    entity: ENTITY,
    artifact: `${ENTITY}状态记录`,
    count: rows.length,
    abnormal: rows.filter((row) => row.abnormal).length,
    byStatus: Object.fromEntries(
      STATUS_ORDER.map((status) => [status, rows.filter((row) => row.status === status).length]),
    ),
  }
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>): EntryRow[] {
  const transectRows = otherModuleRows['transect'] ?? []
  const speciesRows = otherModuleRows['species'] ?? []
  return rows.map(row => {
    const hasTransect = transectRows.some(t => t['样方编号'] === row['样方编号'] && t.status !== '已撤回')
    const speciesMatch = speciesRows.filter(s => s['物种名称'] && row['植被类型'])
    return { ...row, _transect_linked: hasTransect, _species_count: speciesMatch.length }
  })
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const plotRows = allRows['plot'] ?? []
  if (plotRows.some(r => r['样方编号'] === values['样方编号']?.trim() && r.status !== '已撤回')) {
    errors.push('样方编号已存在且未被撤回')
  }
  if (values['覆盖度'] && (parseFloat(values['覆盖度']) < 0 || parseFloat(values['覆盖度']) > 100)) {
    errors.push('覆盖度必须在0-100之间')
  }
  return errors
}
