export type Category = '家族' | '友人' | '旧友' | '同僚' | 'その他'

export interface ContactLog {
  id: string
  date: string   // "2025-03-26"
  memo: string
}

export interface Contact {
  id: string
  name: string
  category: Category
  alertDays: number
  logs: ContactLog[]  // newest first
}

export interface AppData {
  contacts: Contact[]
}

export const CATEGORIES: Category[] = ['家族', '友人', '旧友', '同僚', 'その他']

export const CATEGORY_COLOR: Record<Category, string> = {
  '家族':  '#FF7B54',
  '友人':  '#4FC3F7',
  '旧友':  '#A78BFA',
  '同僚':  '#4CAF50',
  'その他': '#9CA3AF',
}

export const DEFAULT_ALERT_DAYS: Record<Category, number> = {
  '家族':  30,
  '友人':  60,
  '旧友':  180,
  '同僚':  30,
  'その他': 90,
}
