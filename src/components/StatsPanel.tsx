import { BookCheck, CalendarDays, Flame, Library, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { dayKey, type ActivityDays } from '../activity'
import { useI18n } from '../i18n'
import type { Level, VocabWord } from '../types'

/** Weeks shown in the activity chart (newest on the right, like GitHub's). */
const WEEKS = 20
const LEVELS: Level[] = ['A2', 'B1', 'B2', 'C1']

interface Props {
  days: ActivityDays
  words: VocabWord[]
  level: Level
}

/** 0 = no visit, 1 = opened the app, 2-4 = more exercises. */
const intensity = (n: number | undefined) => (n === undefined ? 0 : n === 0 ? 1 : n === 1 ? 2 : n <= 3 ? 3 : 4)

/** Consecutive active days ending today (or yesterday, so the streak survives until tonight). */
function streakOf(days: ActivityDays, now: Date): number {
  const d = new Date(now)
  if (!(dayKey(d) in days)) d.setDate(d.getDate() - 1)
  let n = 0
  while (dayKey(d) in days) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function StatsPanel({ days, words, level }: Props) {
  const { t, lang } = useI18n()
  const s = t.stats
  const locale = lang ?? 'vi'
  // Fixed for this visit, so the chart doesn't shift between renders.
  const [now] = useState(() => {
    const d = new Date()
    d.setHours(12, 0, 0, 0)
    return d
  })

  // Columns of 7 days, Monday first; the last column holds today.
  const weeks = useMemo(() => {
    const start = new Date(now)
    start.setDate(now.getDate() - ((now.getDay() + 6) % 7) - (WEEKS - 1) * 7)
    return Array.from({ length: WEEKS }, (_, w) =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start)
        d.setDate(start.getDate() + w * 7 + i)
        return d > now ? null : d
      }),
    )
  }, [now])

  const fmtDay = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' })
  const fmtMonth = new Intl.DateTimeFormat(locale, { month: 'short' })
  const fmtWeekday = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  // A month's name goes above the first week that starts in it.
  // Skipped when it would touch the previous name (each name needs about 3 columns).
  let lastLabel = -3
  const monthLabels = weeks.map((wk, i) => {
    const first = wk[0]
    const prev = i > 0 ? weeks[i - 1][0] : null
    if (!first || (prev && prev.getMonth() === first.getMonth()) || i - lastLabel < 3 || i > WEEKS - 3) return ''
    lastLabel = i
    return fmtMonth.format(first)
  })

  const activeDays = Object.keys(days).length
  const exercises = Object.values(days).reduce((a, n) => a + n, 0)
  const streak = streakOf(days, now)
  const wordCount = words.length

  const reviews = words.reduce((a, w) => a + (w.reviewCount ?? 0), 0)
  const correct = words.reduce((a, w) => a + (w.correctCount ?? 0), 0)
  const accuracy = reviews >= 10 ? Math.round((correct / reviews) * 100) : null

  const next = LEVELS[LEVELS.indexOf(level) + 1] ?? null
  const note =
    wordCount === 0 && exercises === 0
      ? s.levelNote.start(level)
      : wordCount < 50
        ? s.levelNote.building(level, wordCount)
        : wordCount < 200
          ? s.levelNote.steady(level, wordCount)
          : wordCount < 500
            ? s.levelNote.strong(level, wordCount, next)
            : s.levelNote.advanced(level, wordCount)

  // A different sentence each day.
  const dayNumber = Math.floor(now.getTime() / 86400000)
  const cheer = s.cheers[dayNumber % s.cheers.length]

  return (
    <aside className="stats-panel" aria-label={s.title}>
      <div className="card stats-card">
        <h2 className="stats-title">{s.title}</h2>

        <div className="stat-tiles">
          <div className="stat-tile">
            <CalendarDays size={16} />
            <span className="value">{activeDays}</span>
            <span className="label">{s.days}</span>
          </div>
          <div className="stat-tile">
            <BookCheck size={16} />
            <span className="value">{exercises}</span>
            <span className="label">{s.exercises}</span>
          </div>
          <div className="stat-tile">
            <Library size={16} />
            <span className="value">{wordCount}</span>
            <span className="label">{s.words}</span>
          </div>
        </div>

        <div className="heatmap-head">
          <span className="eyebrow">{s.activity}</span>
          {streak > 0 && (
            <span className="streak">
              <Flame size={14} /> {s.streak(streak)}
            </span>
          )}
        </div>
        <div className="heatmap" style={{ ['--weeks' as string]: WEEKS }}>
          <span />
          {monthLabels.map((m, i) => (
            <span key={`m${i}`} className="hm-month">
              {m}
            </span>
          ))}
          {Array.from({ length: 7 }, (_, row) => (
            <Row
              key={row}
              row={row}
              weeks={weeks}
              days={days}
              label={row % 2 === 0 && weeks[WEEKS - 2][row] ? fmtWeekday.format(weeks[WEEKS - 2][row]!) : ''}
              tip={(d, n) => (n === undefined ? s.tipNone(fmtDay.format(d)) : s.tipActive(fmtDay.format(d), n))}
            />
          ))}
        </div>
        <div className="heatmap-legend">
          {s.less}
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className={`hm-cell l${l}`} />
          ))}
          {s.more}
        </div>
      </div>

      <div className="card stats-card">
        <div className="eyebrow">{s.levelTitle}</div>
        <p className="level-note">{note}</p>
        {accuracy !== null && accuracy < 60 && <p className="hint">{s.reviewTip(accuracy)}</p>}
      </div>

      <div className="card stats-card cheer">
        <Sparkles size={18} />
        <p>{cheer}</p>
      </div>
    </aside>
  )
}

function Row({
  row,
  weeks,
  days,
  label,
  tip,
}: {
  row: number
  weeks: (Date | null)[][]
  days: ActivityDays
  label: string
  tip: (d: Date, n: number | undefined) => string
}) {
  return (
    <>
      <span className="hm-weekday">{label}</span>
      {weeks.map((wk, w) => {
        const d = wk[row]
        if (!d) return <span key={w} />
        const n = days[dayKey(d)]
        const title = tip(d, n)
        return <span key={w} className={`hm-cell l${intensity(n)}`} title={title} role="img" aria-label={title} />
      })}
    </>
  )
}
