import type { EntryRow } from '@/data/types'

export const MODULE = 'camera_trap'
export const ENTITY = '红外相机'
export const NAME = '红外相机'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["相机编号", "布设点位", "存储卡号", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["相机编号", "布设点位", "存储卡号"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认红外相机": "已确认"}

export function validate(values: Record<string, string>): string[] {
  return REQUIRED_FIELDS.filter((field) => !values[field]?.trim())
}

export function actionTarget(action: string): string | undefined {
  return ACTION_RULES[action]
}

export function crossReference(rows: EntryRow[], otherModuleRows: Record<string, EntryRow[]>): EntryRow[] {
  const remoteRows = otherModuleRows['remote_img'] ?? []
  const speciesRows = otherModuleRows['species'] ?? []
  return rows.map(row => {
    const hasRemote = remoteRows.some(r => r['相机编号'] === row['相机编号'] && r.status !== '已撤回')
    const speciesLinked = speciesRows.some(s => s['物种名称'] && row['布设点位'])
    return { ...row, _remote_linked: hasRemote, _species_check: speciesLinked }
  })
}

export function validateBusiness(values: Record<string, string>, allRows: Record<string, EntryRow[]>): string[] {
  const errors: string[] = []
  const cameraRows = allRows['camera_trap'] ?? []
  if (cameraRows.some(r => r['相机编号'] === values['相机编号']?.trim() && r.status !== '已撤回')) {
    errors.push('相机编号已存在且未被撤回')
  }
  if (values['存储卡号'] && !/^[A-Z0-9]{4,}$/.test(values['存储卡号'])) {
    errors.push('存储卡号格式应为大写字母和数字组合')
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
