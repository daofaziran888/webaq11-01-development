import type { FieldRound } from './rounds'

export interface RoundReview {
  round: FieldRound
  checkedAt: string
  reviewer: string
  result: '已复核' | '待补查'
}

const reviewKey = 'ecomonitor-desk:round-reviews'

function validPoint(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false
  const row = value as Record<string, unknown>
  return typeof row.id === 'string' && typeof row.name === 'string' && typeof row.done === 'boolean'
}

export async function readDelivery(file: File): Promise<FieldRound> {
  const record = JSON.parse(await file.text()) as Partial<FieldRound> | null
  if (!record || typeof record.id !== 'string' || typeof record.site !== 'string' ||
      typeof record.name !== 'string' || typeof record.revision !== 'string' ||
      typeof record.route !== 'string' || typeof record.date !== 'string' ||
      typeof record.lead !== 'string' || typeof record.note !== 'string' || !record.note ||
      record.state !== '已交班' || !Array.isArray(record.checkpoints) ||
      !record.checkpoints.every(validPoint)) throw new Error('这个文件缺少可复核的交班信息')
  return record as FieldRound
}

export function allReviews(): RoundReview[] {
  return JSON.parse(localStorage.getItem(reviewKey) || '[]') as RoundReview[]
}

export function confirmReview(round: FieldRound, reviewer: string): RoundReview {
  if (!reviewer.trim()) throw new Error('请填写复核人')
  const result = round.checkpoints.every((point) => point.done) ? '已复核' : '待补查'
  const review = {round, reviewer: reviewer.trim(), checkedAt: new Date().toISOString(), result} as const
  const reviews = allReviews().filter(({round: existing}) => existing.id !== round.id)
  localStorage.setItem(reviewKey, JSON.stringify([...reviews, review]))
  return review
}

export function downloadReviews(reviews: RoundReview[]) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(reviews, null, 2)], {type: 'application/json'}))
  const link = document.createElement('a')
  link.href = url
  link.download = '巡查复核记录.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
