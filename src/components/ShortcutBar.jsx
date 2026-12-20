import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

// 頂部快捷鍵列：左邊固定 ✈️飛機 🏨飯店 💰費用（捲動到首頁對應區塊），
// 右邊行程日期膠囊可左右捲動，點日期跳該天每日行程。
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
const THEME_KEYWORDS = [
  '玉龍雪山', '熊貓基地', '蒼山', '洱海西線', '洱海東線', '束河', '沙溪市集',
  '白沙', '道頓堀', '最後採買', '待規劃',
]

function shortLabel(day) {
  const text = `${day.city || ''} ${day.summary || ''}`
  for (const k of THEME_KEYWORDS)
    if (text.includes(k))
      return k
        .replace('最後', '')
        .replace('玉龍雪山', '雪山')
        .replace('熊貓基地', '熊貓')
        .replace('洱海西線', '洱海西')
        .replace('洱海東線', '洱海東')
        .replace('沙溪市集', '沙溪')
  const city = (day.city || '').split('→').pop().replace(/（.*?）/g, '').trim()
  return city.slice(0, 4)
}

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const FIXED = [
  { id: 'flights', icon: '✈️', label: '飛機' },
  { id: 'hotels', icon: '🏨', label: '飯店' },
  { id: 'expenses-summary', icon: '💰', label: '費用' },
]

export default function ShortcutBar({ days, today }) {
  const todayRef = useRef(null)
  useEffect(() => {
    todayRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [])

  return (
    <div className="sticky top-0 z-40 border-b border-paper-border bg-paper/95 backdrop-blur">
      <div className="flex items-stretch gap-2 px-3 py-3">
        {/* 左邊固定三顆 */}
        <div className="flex shrink-0 items-stretch gap-2">
          {FIXED.map((b) => (
            <button
              key={b.id}
              onClick={() => scrollToId(b.id)}
              className="flex w-[64px] flex-col items-center justify-center rounded-2xl border border-paper-border bg-paper-card py-2.5 active:bg-paper"
            >
              <span className="text-[20px] leading-none">{b.icon}</span>
              <span className="mt-1 text-[13px] font-bold leading-none">{b.label}</span>
            </button>
          ))}
        </div>
        <div className="w-px shrink-0 bg-paper-border" />
        {/* 右邊日期膠囊（左右捲動） */}
        <div className="flex flex-1 items-stretch gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {days.map((day) => {
            const [, m, d] = day.date.split('-').map(Number)
            const wd = WEEKDAYS[new Date(day.date + 'T12:00:00').getDay()]
            const isToday = day.date === today
            return (
              <Link
                key={day.id}
                ref={isToday ? todayRef : undefined}
                to={`/day/${day.id}`}
                className={`flex w-[68px] shrink-0 flex-col items-center justify-center rounded-2xl border py-2.5 ${
                  isToday
                    ? 'border-transparent bg-[#0b57d0] text-white'
                    : 'border-paper-border bg-paper-card active:bg-paper'
                }`}
              >
                <span className="whitespace-nowrap text-[16px] font-bold leading-none">
                  {m}/{d} {wd}
                </span>
                <span
                  className={`mt-1 whitespace-nowrap text-[13px] leading-none ${
                    isToday ? 'text-white/85' : 'text-ink-muted'
                  }`}
                >
                  {shortLabel(day)}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// 已訂費用摘要（首頁區塊，💰費用快捷鍵捲動到這裡）
export function ExpenseSummary({ lines = [], note }) {
  if (!lines.length) return null
  return (
    <section
      id="expenses-summary"
      className="mb-8 scroll-mt-20 overflow-hidden rounded-2xl border border-paper-border bg-paper-card shadow-sm"
    >
      <div className="px-4 py-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-bold">💰 已訂費用摘要</span>
          <Link
            to="/expenses"
            className="text-xs font-bold text-seal underline underline-offset-2"
          >
            花費記錄 ›
          </Link>
        </div>
        <ul className="mt-1.5 space-y-1">
          {lines.map((l) => (
            <li key={l.label} className="flex items-baseline justify-between text-sm">
              <span className="text-ink-muted">{l.label}</span>
              <span className="shrink-0 whitespace-nowrap font-bold">{l.value}</span>
            </li>
          ))}
        </ul>
        {note && <p className="mt-1.5 text-[11px] text-ink-muted">{note}</p>}
      </div>
    </section>
  )
}
