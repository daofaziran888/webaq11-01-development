import type { EntryRow } from '@/data/types'

export const MODULE = 'site_visit'
export const ENTITY = '野外巡查'
export const NAME = '野外巡查'
export const OPERATION_TERM = "提交确认"
export const FIELDS = ["巡查日期", "巡查路线", "发现事项", "登记编号", "负责人", "生效版本", "附注"]
export const REQUIRED_FIELDS = ["巡查日期", "巡查路线", "发现事项"]
export const STATUS_ORDER = ["草稿", "待确认", "已确认", "已撤回"]
export const ACTION_RULES: Record<string, string> = {"提交确认": "待确认", "撤回记录": "已撤回", "确认野外巡查": "已确认"}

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
