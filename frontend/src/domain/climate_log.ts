import type { EntryRow } from '@/data/types'

export const MODULE = 'climate_log'
export const ENTITY = '小气候站'
export const NAME = '小气候站'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["站号编号", "温湿读数", "辐射值", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["站号编号", "温湿读数", "辐射值"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认小气候站": "已确认"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>): EntryRow[] {
  const growthRows = otherModuleRows['growth_ring'] ?? []
  const phenologyRows = otherModuleRows['phenology'] ?? []
  return rows.map(row => {
    const ringLinked = growthRows.some(g => g['站号编号'] === row['站号编号'] && g.status !== '已撤回')
    const phenoCheck = phenologyRows.filter(p => p['站号编号'] === row['站号编号'])
    return { ...row, _ring_linked: ringLinked, _pheno_count: phenoCheck.length }
  })
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const climateRows = allRows['climate_log'] ?? []
  if (climateRows.some(r => r['站号编号'] === values['站号编号']?.trim() && r.status !== '已撤回')) {
    errors.push('站号编号已存在且未被撤回')
  }
  if (values['辐射值'] && parseFloat(values['辐射值']) < 0) {
    errors.push('辐射值不能为负')
  }
  return errors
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
