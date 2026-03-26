import type { AppData } from '../types'

const KEY = 'hisashiburi_v1'

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as AppData) : { contacts: [] }
  } catch {
    return { contacts: [] }
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function clearData(): void {
  localStorage.removeItem(KEY)
}
