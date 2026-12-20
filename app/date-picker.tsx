import { useRef, useState, type KeyboardEvent } from 'react'
import { calendarDate, parseDate } from '@/lib/calendar'
import { Picker } from './picker'

export const iso = (date: Date) => date.toISOString().slice(0, 10)
const fullDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'full' })
const monthLabel = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long' })
const monthNames = Array.from({ length: 12 }, (_, i) => monthLabel.format(calendarDate(2000, i + 1, 1)))
const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const first = calendarDate(1, 1, 1)
const last = calendarDate(9999, 12, 31)

type DateProps = { value: string; today: string; onChange: (date: string) => void; birth?: boolean }

export function DatePicker(props: DateProps) {
  const { value, birth } = props
  const text = value ? value.slice(5, 7) + '/' + value.slice(8) + '/' + value.slice(0, 4) : 'mm/dd/yyyy'
  const label = birth ? 'Birthdate' : 'Preview date'
  const trigger = (
    <>
      <span>{text}</span>
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <path d="M2 3h12v11H2zM2 6h12M5 1v4m6-4v4" />
      </svg>
    </>
  )
  return (
    <Picker
      kind="calendar"
      label={label + ', ' + (value ? fullDate.format(parseDate(value)!) : 'optional')}
      trigger={trigger}
    >
      {(close) => <Calendar {...props} close={close} />}
    </Picker>
  )
}

function Calendar({ value, today, onChange, birth, close }: DateProps & { close: () => void }) {
  const [cursor, setCursor] = useState(() => parseDate(value || today)!)
  const [months, setMonths] = useState(false)
  const [draft, setDraft] = useState<string | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  const max = birth ? parseDate(today)! : last
  const year = cursor.getUTCFullYear()
  const month = cursor.getUTCMonth() + 1
  const day = cursor.getUTCDate()
  const start = calendarDate(year, month, 1)
  const days = calendarDate(year, month + 1, 0).getUTCDate()
  const canGoBack = start > first
  const canGoForward = calendarDate(year, month + 1, 1) <= max

  function choose(date: string) {
    onChange(date)
    close()
  }
  function move(next: Date, focus = false) {
    const bounded = next < first ? first : next > max ? max : next
    setCursor(bounded)
    setDraft(null)
    if (focus)
      requestAnimationFrame(() =>
        grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true }),
      )
  }
  function go(y: number, m: number, focus = false) {
    const end = calendarDate(y, m + 1, 0).getUTCDate()
    move(calendarDate(y, m, Math.min(day, end)), focus)
  }
  function commitYear() {
    const y = Number(draft)
    if (y >= 1 && y <= max.getUTCFullYear()) go(y, month)
    else setDraft(null)
  }
  function navigate(e: KeyboardEvent) {
    const delta: Record<string, number> = {
      ArrowUp: -7,
      ArrowDown: 7,
      ArrowLeft: -1,
      ArrowRight: 1,
      Home: -cursor.getUTCDay(),
      End: 6 - cursor.getUTCDay(),
    }
    if (Object.hasOwn(delta, e.key)) move(calendarDate(year, month, day + delta[e.key]), true)
    else if (e.key === 'PageUp' || e.key === 'PageDown')
      go(year, month + (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1), true)
    else return
    e.preventDefault()
  }
  return (
    <>
      <div className="month-header">
        <button
          aria-label="Previous month"
          disabled={!canGoBack}
          onClick={() => {
            setMonths(false)
            go(year, month - 1)
          }}
        >
          ‹
        </button>
        <button className="month-name" aria-expanded={months} onClick={() => setMonths(!months)}>
          {monthNames[month - 1]}
        </button>
        <input
          type="text"
          inputMode="numeric"
          aria-label="Year"
          maxLength={4}
          value={draft ?? String(year).padStart(4, '0')}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '')
            if (digits.length === 4 && Number(digits) > 0 && Number(digits) <= max.getUTCFullYear())
              go(Number(digits), month)
            else setDraft(digits)
          }}
          onBlur={commitYear}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              const wanted = Number(draft)
              setMonths(false)
              go(wanted > 0 && wanted <= max.getUTCFullYear() ? wanted : year, month, true)
            }
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              go(year + (e.key === 'ArrowUp' ? 1 : -1), month)
            }
          }}
        />
        <button
          aria-label="Next month"
          disabled={!canGoForward}
          onClick={() => {
            setMonths(false)
            go(year, month + 1)
          }}
        >
          ›
        </button>
      </div>
      {months ? (
        <div className="month-grid">
          {monthNames.map((name, i) => (
            <button
              key={name}
              disabled={calendarDate(year, i + 1, 1) > max}
              aria-label={name}
              aria-pressed={month === i + 1}
              onClick={() => {
                setMonths(false)
                go(year, i + 1, true)
              }}
            >
              {name.slice(0, 3)}
            </button>
          ))}
        </div>
      ) : (
        <div className="date-grid" ref={grid} onKeyDown={navigate}>
          {weekdays.map((name) => (
            <span aria-hidden key={name}>
              {name}
            </span>
          ))}
          {Array.from({ length: days }, (_, i) => {
            const date = calendarDate(year, month, i + 1)
            const key = iso(date)
            return (
              <button
                key={key}
                data-focus={day === i + 1 || undefined}
                tabIndex={day === i + 1 ? 0 : -1}
                style={i === 0 ? { gridColumnStart: start.getUTCDay() + 1 } : undefined}
                aria-label={fullDate.format(date)}
                aria-current={key === today ? 'date' : undefined}
                aria-pressed={key === value}
                disabled={date > max}
                onClick={() => choose(key)}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      )}
      <div className="picker-actions">
        <button onClick={() => choose('')}>{birth ? 'Clear' : 'Today'}</button>
        <button onClick={close}>Cancel</button>
      </div>
    </>
  )
}
