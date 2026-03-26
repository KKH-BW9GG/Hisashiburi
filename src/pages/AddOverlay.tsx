import { useState } from 'react'
import { CATEGORIES, CATEGORY_COLOR, DEFAULT_ALERT_DAYS } from '../types'
import { today } from '../lib/calc'
import type { Category, Contact, ContactLog } from '../types'

interface Props {
  initial?: Contact
  onSave: (c: Contact) => void
  onClose: () => void
}

const ALERT_OPTIONS = [14, 30, 60, 90, 180, 365]
const ALERT_LABELS: Record<number, string> = {
  14: '2週間', 30: '1ヶ月', 60: '2ヶ月', 90: '3ヶ月', 180: '半年', 365: '1年',
}

export default function AddOverlay({ initial, onSave, onClose }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState<Category>(initial?.category ?? '友人')
  const [alertDays, setAlertDays] = useState(initial?.alertDays ?? DEFAULT_ALERT_DAYS['友人'])
  const [lastDate, setLastDate] = useState(initial?.logs[0]?.date ?? today())
  const [error, setError] = useState('')

  const isEdit = !!initial

  function handleCategoryChange(c: Category) {
    setCategory(c)
    if (!isEdit) setAlertDays(DEFAULT_ALERT_DAYS[c])
  }

  function handleSave() {
    if (!name.trim()) { setError('名前を入力してください'); return }
    const log: ContactLog = { id: Date.now().toString(), date: lastDate, memo: '' }
    const contact: Contact = {
      id: initial?.id ?? Date.now().toString(),
      name: name.trim(),
      category,
      alertDays,
      logs: isEdit
        ? (initial.logs[0]?.date === lastDate ? initial.logs : [log, ...initial.logs])
        : [log],
    }
    onSave(contact)
  }

  const catColor = CATEGORY_COLOR[category]

  return (
    <div
      className="fixed inset-0 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', zIndex: 50 }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="overlay-in w-full max-w-md rounded-t-3xl px-5 pt-6 pb-8 flex flex-col gap-4"
        style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}
      >
        <div className="flex justify-between items-center">
          <h2 className="text-base font-bold" style={{ color: 'var(--text)' }}>
            {isEdit ? '編集' : '人を追加する'}
          </h2>
          <button onClick={onClose} className="text-xl" style={{ color: 'var(--text-sub)' }}>×</button>
        </div>

        {/* Name */}
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--text-sub)' }}>名前</label>
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setError('') }}
            placeholder="例：田中さん、お母さん"
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)' }}
            autoFocus
          />
          {error && <p className="text-xs mt-1" style={{ color: '#f44336' }}>{error}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="text-xs block mb-2" style={{ color: 'var(--text-sub)' }}>カテゴリ</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => handleCategoryChange(c)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                style={{
                  background: category === c ? CATEGORY_COLOR[c] + '33' : 'var(--bg3)',
                  border: `1px solid ${category === c ? CATEGORY_COLOR[c] : 'var(--border)'}`,
                  color: category === c ? CATEGORY_COLOR[c] : 'var(--text-sub)',
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Last contact date */}
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--text-sub)' }}>最後に会った / 連絡した日</label>
          <input
            type="date"
            value={lastDate}
            max={today()}
            onChange={e => setLastDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', colorScheme: 'dark' }}
          />
        </div>

        {/* Alert threshold */}
        <div>
          <label className="text-xs block mb-2" style={{ color: 'var(--text-sub)' }}>
            アラートのタイミング —
            <span style={{ color: catColor, fontWeight: 600 }}> {ALERT_LABELS[alertDays] ?? `${alertDays}日`}以上会っていない場合</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {ALERT_OPTIONS.map(d => (
              <button
                key={d}
                onClick={() => setAlertDays(d)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                style={{
                  background: alertDays === d ? catColor + '33' : 'var(--bg3)',
                  border: `1px solid ${alertDays === d ? catColor : 'var(--border)'}`,
                  color: alertDays === d ? catColor : 'var(--text-sub)',
                }}
              >
                {ALERT_LABELS[d]}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3.5 rounded-xl text-sm font-bold mt-1"
          style={{ background: catColor, color: '#000' }}
        >
          {isEdit ? '更新する' : '登録する'}
        </button>
      </div>
    </div>
  )
}
