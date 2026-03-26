export function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export function daysSince(dateStr: string): number {
  const d = new Date(dateStr)
  const now = new Date()
  d.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((now.getTime() - d.getTime()) / 86_400_000))
}

/** 0 = fresh … 1+ = overdue */
export function urgencyRatio(days: number, alertDays: number): number {
  return days / Math.max(1, alertDays)
}

export function urgencyColor(ratio: number): string {
  if (ratio < 0.5) return '#4FC3F7'   // cyan  — 良好
  if (ratio < 0.8) return '#F5C842'   // gold  — そろそろ
  if (ratio < 1.0) return '#FF7043'   // orange — もうすぐ
  return '#f44336'                    // red   — 期限超過
}

export function urgencyLabel(ratio: number): string {
  if (ratio < 0.5) return '良好'
  if (ratio < 0.8) return 'そろそろ'
  if (ratio < 1.0) return 'もうすぐ'
  return 'ひさしぶり！'
}

export function formatDays(days: number): string {
  if (days === 0) return '今日'
  if (days < 8)   return `${days}日前`
  const weeks = Math.floor(days / 7)
  if (weeks < 5)  return `${weeks}週間前`
  const months = Math.floor(days / 30)
  if (months < 13) return `${months}ヶ月前`
  const years  = Math.floor(days / 365)
  const rem    = Math.floor((days % 365) / 30)
  return rem > 0 ? `${years}年${rem}ヶ月前` : `${years}年前`
}
