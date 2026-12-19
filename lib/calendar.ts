import { DEFAULTS } from './constants'

// A date on the calendar is represented by midnight UTC. Only todayIn reads a clock.
// Month and day arguments are one-based. Internal arithmetic may cross year boundaries.
const DAY = 86_400_000
export function calendarDate(year: number, month: number, day: number) {
  const result = new Date(0)
  result.setUTCFullYear(year, month - 1, day)
  return result
}

export function parseDate(value: string | null) {
  const match = value?.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (!match) return null
  const [, year, month, day] = match.map(Number)
  const d = calendarDate(year, month, day)
  return year && d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day
    ? d
    : null
}

export function todayIn(now: Date, timeZone: string) {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    })
    const parts = Object.fromEntries(formatter.formatToParts(now).map((p) => [p.type, Number(p.value)]))
    return calendarDate(parts.year, parts.month, parts.day)
  } catch {
    return calendarDate(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate())
  }
}

export const daysBetween = (start: Date, end: Date) => (end.getTime() - start.getTime()) / DAY

export function yearProgress(date: Date) {
  const year = date.getUTCFullYear()
  const start = calendarDate(year, 1, 1)
  const total = daysBetween(start, calendarDate(year + 1, 1, 1))
  const day = daysBetween(start, date) + 1
  return { year, day, total, left: total - day, percent: Math.floor((day * 100) / total) }
}

export function birthday(birth: Date | null, year: number) {
  if (!birth || birth.getUTCFullYear() > year) return null
  const month = birth.getUTCMonth() + 1
  // Celebrate February 29 on the last day of February in common years.
  const last = calendarDate(year, month + 1, 0).getUTCDate()
  return calendarDate(year, month, Math.min(last, birth.getUTCDate()))
}

export function lifeProgress(date: Date, birth: Date) {
  const end = birthday(birth, birth.getUTCFullYear() + DEFAULTS.LIFESPAN)!
  const total = daysBetween(birth, end)
  const elapsed = Math.max(0, daysBetween(birth, date))
  const cells = Math.ceil(total / 7)
  const complete = elapsed >= total
  return {
    cells,
    weeks: Math.floor(elapsed / 7),
    current: date < birth ? -1 : complete ? cells : Math.floor(elapsed / 7),
    percent: complete ? 100 : Math.floor((elapsed * 1000) / total) / 10,
  }
}

export function ordinal(n: number) {
  const teen = n % 100 >= 11 && n % 100 <= 13
  return String(n) + (teen ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th')
}

function nthWeekday(year: number, month: number, weekday: number, n: number) {
  const first = calendarDate(year, month, 1).getUTCDay()
  return calendarDate(year, month, 1 + ((weekday + 7 - first) % 7) + 7 * (n - 1))
}
export const thanksgiving = (year: number) => nthWeekday(year, 11, 4, 4)
