import { CATEGORY_COLOR } from '../types'
import { daysSince, urgencyColor, urgencyLabel, urgencyRatio, formatDays } from '../lib/calc'
import type { Contact } from '../types'

interface Props {
  contact: Contact
  onEdit:  () => void
  onDelete: () => void
  onMet:   () => void
  onClose: () => void
}

export default function DetailOverlay({ contact, onEdit, onDelete, onMet, onClose }: Props) {
  const days  = daysSince(contact.logs[0]?.date ?? '1970-01-01')
  const ratio = urgencyRatio(days, contact.alertDays)
  const color = urgencyColor(ratio)
  const label = urgencyLabel(ratio)
  const catColor = CATEGORY_COLOR[contact.category]

  function confirmDelete() {
    if (window.confirm(`${contact.name} を削除しますか？`)) onDelete()
  }

  return (
    <div
      className="fixed inset-0 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', zIndex: 50 }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="overlay-in w-full max-w-md rounded-t-3xl px-5 pt-6 pb-8"
        style={{ background: 'var(--bg2)', border: '1px solid var(--border)', maxHeight: '80vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: catColor + '22', color: catColor }}>
                {contact.category}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: color + '22', color }}>
                {label}
              </span>
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>{contact.name}</h2>
          </div>
          <button onClick={onClose} className="text-xl" style={{ color: 'var(--text-sub)' }}>×</button>
        </div>

        {/* Big number */}
        <div className="text-center py-6 rounded-2xl mb-5" style={{ background: 'var(--bg3)' }}>
          {contact.logs.length > 0 ? (
            <>
              <p className="font-black leading-none mb-1"
                style={{ fontSize: 'clamp(4rem, 20vw, 6rem)', color, fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"' }}>
                {days}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-sub)' }}>日ぶり</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-sub)' }}>
                最終コンタクト：{formatDays(days)}
              </p>
            </>
          ) : (
            <p className="text-sm" style={{ color: 'var(--text-sub)' }}>まだ記録なし</p>
          )}
        </div>

        {/* Met today */}
        <button
          onClick={onMet}
          className="w-full py-3.5 rounded-xl text-sm font-bold mb-4"
          style={{ background: color, color: '#000' }}
        >
          今日会った / 連絡した
        </button>

        {/* History */}
        {contact.logs.length > 0 && (
          <div className="mb-5">
            <p className="text-xs mb-2 font-semibold" style={{ color: 'var(--text-sub)' }}>
              コンタクト履歴
            </p>
            <div className="flex flex-col gap-1">
              {contact.logs.slice(0, 10).map((log, i) => (
                <div key={log.id} className="flex justify-between items-center py-2 text-sm"
                  style={{ borderBottom: i < contact.logs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ color: i === 0 ? 'var(--text)' : 'var(--text-sub)' }}>{log.date}</span>
                  {i === 0 && <span className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: color + '22', color }}>最新</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button onClick={onEdit}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: 'var(--bg3)', color: 'var(--text)', border: '1px solid var(--border)' }}>
            編集
          </button>
          <button onClick={confirmDelete}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: 'var(--bg3)', color: '#f44336', border: '1px solid var(--border)' }}>
            削除
          </button>
        </div>
      </div>
    </div>
  )
}
