import type { EntryRow } from '@/data/types'

export const MODULE = 'canopy'
export const ENTITY = '冠层测量'
export const NAME = '冠层测量'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["测点编号", "叶面积", "郁闭度", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["测点编号", "叶面积", "郁闭度"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认冠层测量": "已确认"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>): EntryRow[] {
  const cameraRows = otherModuleRows['camera_trap'] ?? []
  return rows.map(row => {
    const linked = cameraRows.some(c => c['测点编号'] === row['测点编号'] && c.status !== '已撤回')
    return { ...row, _camera_linked: linked }
  })
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const canopyRows = allRows['canopy'] ?? []
  if (canopyRows.some(r => r['测点编号'] === values['测点编号']?.trim() && r.status !== '已撤回')) {
    errors.push('测点编号已存在且未被撤回')
  }
  if (values['叶面积'] && parseFloat(values['叶面积']) < 0) {
    errors.push('叶面积不能为负值')
  }
  if (values['郁闭度'] && (parseFloat(values['郁闭度']) < 0 || parseFloat(values['郁闭度']) > 1)) {
    errors.push('郁闭度必须在0-1之间')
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
