import type { EntryRow } from '@/data/types'

export const MODULE = 'sound_rec'
export const ENTITY = '鸣声记录'
export const NAME = '鸣声记录'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["记录编号", "物种判断", "录音时段", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["记录编号", "物种判断", "录音时段"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认鸣声记录": "已确认"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>): EntryRow[] {
  const speciesRows = otherModuleRows['species'] ?? []
  return rows.map(row => {
    const hasSpecies = speciesRows.some(s => s['物种名称'] === row['物种判断'] && s.status !== '已撤回')
    return { ...row, _species_matched: hasSpecies }
  })
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const soundRows = allRows['sound_rec'] ?? []
  if (soundRows.some(r => r['记录编号'] === values['记录编号']?.trim() && r.status !== '已撤回')) {
    errors.push('记录编号已存在且未被撤回')
  }
  if (values['录音时段'] && !/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(values['录音时段'])) {
    errors.push('录音时段格式应为HH:MM-HH:MM')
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
