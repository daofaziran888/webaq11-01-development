import type { EntryRow } from '@/data/types'

export const MODULE = 'litter'
export const ENTITY = '凋落物框'
export const NAME = '凋落物框'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["框号编号", "收集周期", "干重克数", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["框号编号", "收集周期", "干重克数"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认凋落物框": "已确认"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>): EntryRow[] {
  const plotRows = otherModuleRows['plot'] ?? []
  const soilRows = otherModuleRows['soil_profile'] ?? []
  return rows.map(row => {
    const hasPlot = plotRows.some(p => p['样方编号'] === row['框号编号'] && p.status !== '已撤回')
    const soilMatch = soilRows.filter(s => s['剖面编号'] && row['框号编号'])
    return { ...row, _plot_linked: hasPlot, _soil_linked: soilMatch.length }
  })
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const litterRows = allRows['litter'] ?? []
  if (litterRows.some(r => r['框号编号'] === values['框号编号']?.trim() && r.status !== '已撤回')) {
    errors.push('框号编号已存在且未被撤回')
  }
  if (values['干重克数'] && parseFloat(values['干重克数']) < 0) {
    errors.push('干重克数不能为负值')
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
