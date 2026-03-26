import { useState } from 'react'
import { loadData, saveData } from '../lib/storage'
import { daysSince, urgencyRatio, urgencyColor, urgencyLabel, formatDays, today } from '../lib/calc'
import { CATEGORY_COLOR } from '../types'
import type { Contact, AppData } from '../types'
import AddOverlay from './AddOverlay'
import DetailOverlay from './DetailOverlay'

export default function MainPage() {
  const [data, setData] = useState<AppData>(loadData)
  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Contact | null>(null)
  const [detailTarget, setDetailTarget] = useState<Contact | null>(null)
  const [metToday, setMetToday] = useState<string | null>(null)

  function persist(next: AppData) {
    setData(next)
    saveData(next)
  }

  function handleMet(contact: Contact) {
    const log = { id: Date.now().toString(), date: today(), memo: '' }
    const updated: Contact = { ...contact, logs: [log, ...contact.logs] }
    persist({ contacts: data.contacts.map(c => c.id === contact.id ? updated : c) })
    setMetToday(contact.id)
    setTimeout(() => setMetToday(null), 1800)
    // Sync detail if open
    if (detailTarget?.id === contact.id) setDetailTarget(updated)
  }

  function handleSave(contact: Contact) {
    const exists = data.contacts.find(c => c.id === contact.id)
    const contacts = exists
      ? data.contacts.map(c => c.id === contact.id ? contact : c)
      : [...data.contacts, contact]
    persist({ contacts })
    setAddOpen(false)
    setEditTarget(null)
  }

  function handleDelete(id: string) {
    persist({ contacts: data.contacts.filter(c => c.id !== id) })
    setDetailTarget(null)
  }

  // Sort by urgency ratio (highest first = most overdue)
  const sorted = [...data.contacts].sort((a, b) => {
    const ra = urgencyRatio(daysSince(a.logs[0]?.date ?? '1970-01-01'), a.alertDays)
    const rb = urgencyRatio(daysSince(b.logs[0]?.date ?? '1970-01-01'), b.alertDays)
    return rb - ra
  })

  const overdueCount = sorted.filter(c => {
    const days = daysSince(c.logs[0]?.date ?? '1970-01-01')
    return urgencyRatio(days, c.alertDays) >= 1
  }).length

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-md mx-auto px-5 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold" style={{ color: 'var(--text)' }}>ひさしぶり</h1>
            {overdueCount > 0 ? (
              <p className="text-xs" style={{ color: '#f44336' }}>
                {overdueCount}人に連絡していません
              </p>
            ) : (
              <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
                大切な人との時間を記録する
              </p>
            )}
          </div>
          <button
            onClick={() => setAddOpen(true)}
            className="px-3 py-1.5 rounded-xl text-sm font-semibold"
            style={{ background: '#4FC3F7', color: '#000' }}
          >
            ＋ 追加
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto px-5 pt-5 fade-up">
        {sorted.length === 0 ? (
          /* Empty state */
          <div className="text-center py-16">
            <p className="text-4xl mb-4">👤</p>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
              大切な人を登録しましょう
            </p>
            <p className="text-xs mb-6" style={{ color: 'var(--text-sub)' }}>
              最後に会った日を記録すると<br />「そろそろ会いたい」が見えてくる
            </p>
            <button
              onClick={() => setAddOpen(true)}
              className="px-6 py-3 rounded-xl text-sm font-bold"
              style={{ background: '#4FC3F7', color: '#000' }}
            >
              ＋ 最初の1人を登録する
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sorted.map(contact => {
              const days = daysSince(contact.logs[0]?.date ?? '1970-01-01')
              const ratio = urgencyRatio(days, contact.alertDays)
              const color = urgencyColor(ratio)
              const label = urgencyLabel(ratio)
              const isMet = metToday === contact.id
              const catColor = CATEGORY_COLOR[contact.category]

              return (
                <div
                  key={contact.id}
                  className="card rounded-2xl px-4 py-4 cursor-pointer"
                  style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}
                  onClick={() => setDetailTarget(contact)}
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* Left: days counter */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: catColor + '22', color: catColor }}
                        >
                          {contact.category}
                        </span>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: color + '22', color }}
                        >
                          {label}
                        </span>
                      </div>
                      <p className="text-base font-bold truncate" style={{ color: 'var(--text)' }}>
                        {contact.name}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-sub)' }}>
                        {contact.logs.length > 0 ? formatDays(days) : '未記録'}
                      </p>
                    </div>

                    {/* Right: big day counter */}
                    <div className="text-right shrink-0">
                      <p
                        className="font-black leading-none"
                        style={{
                          fontSize: days > 999 ? '2rem' : '2.5rem',
                          color,
                          fontVariantNumeric: 'tabular-nums',
                          fontFeatureSettings: '"tnum"',
                        }}
                      >
                        {contact.logs.length > 0 ? days : '—'}
                      </p>
                      {contact.logs.length > 0 && (
                        <p className="text-xs" style={{ color: 'var(--text-sub)' }}>日</p>
                      )}
                    </div>
                  </div>

                  {/* Progress bar */}
                  {contact.logs.length > 0 && (
                    <div className="mt-3 w-full h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg3)' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, ratio * 100)}%`,
                          background: color,
                          transition: 'width 0.8s ease-out',
                        }}
                      />
                    </div>
                  )}

                  {/* Met today button */}
                  <button
                    onClick={e => { e.stopPropagation(); handleMet(contact) }}
                    className="mt-3 w-full py-2 rounded-xl text-sm font-semibold transition-all"
                    style={{
                      background: isMet ? color + '33' : 'var(--bg3)',
                      color: isMet ? color : 'var(--text-sub)',
                      border: `1px solid ${isMet ? color : 'var(--border)'}`,
                    }}
                  >
                    {isMet ? '✓ 記録しました！' : '今日会った / 連絡した'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Overlays */}
      {(addOpen || editTarget) && (
        <AddOverlay
          initial={editTarget ?? undefined}
          onSave={handleSave}
          onClose={() => { setAddOpen(false); setEditTarget(null) }}
        />
      )}
      {detailTarget && (
        <DetailOverlay
          contact={detailTarget}
          onEdit={() => { setEditTarget(detailTarget); setDetailTarget(null) }}
          onDelete={() => handleDelete(detailTarget.id)}
          onMet={() => { handleMet(detailTarget) }}
          onClose={() => setDetailTarget(null)}
        />
      )}
    </div>
  )
}
