import type { EntryRow } from '@/data/types'

export const MODULE = 'habitat'
export const ENTITY = '生境描述'
export const NAME = '生境描述'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["生境类型", "干扰程度", "坡向坡度", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["生境类型", "干扰程度", "坡向坡度"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认生境描述": "已确认"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>): EntryRow[] {
  const speciesRows = otherModuleRows['species'] ?? []
  const plotRows = otherModuleRows['plot'] ?? []
  return rows.map(row => {
    const speciesLinked = speciesRows.filter(s => s['生境类型'] === row['生境类型'])
    const plotCheck = plotRows.some(p => p['生境类型'] === row['生境类型'] && p.status !== '已撤回')
    return { ...row, _species_in_habitat: speciesLinked.length, _plot_has_habitat: plotCheck }
  })
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const habitatRows = allRows['habitat'] ?? []
  if (habitatRows.some(r => r['生境类型'] === values['生境类型']?.trim() && r['干扰程度'] === values['干扰程度']?.trim() && r.status !== '已撤回')) {
    errors.push('同生境类型、同干扰程度已存在且未被撤回')
  }
  if (values['坡向坡度'] && !/^[NESW]+$/.test(values['坡向坡度'])) {
    errors.push('坡向坡度应为N/E/S/W组合')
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
