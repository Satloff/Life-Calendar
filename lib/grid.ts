import { birthday, calendarDate, daysBetween } from './calendar'
import { DEFAULTS, months } from './constants'

export interface Panel {
  label: string
  first: number
  count: number
  offset: number
}

// All panel indices are zero-based. A calendar week starts on Sunday.
export function grid(layout: 'months' | 'quarters', year: number) {
  const monthly = layout === 'months'
  const step = monthly ? 1 : 3
  const start = calendarDate(year, 1, 1)
  const panels: Panel[] = Array.from({ length: 12 / step }, (_, i) => {
    const from = calendarDate(year, 1 + i * step, 1)
    const to = calendarDate(year, 1 + (i + 1) * step, 1)
    return {
      first: daysBetween(start, from),
      count: daysBetween(from, to),
      offset: from.getUTCDay(),
      label: monthly ? months[i] : 'Q' + (i + 1),
    }
  })
  return { rows: monthly ? 6 : 14, panels }
}

// A week belongs to the age at which it starts. Using birthday boundaries keeps
// a continuous seven-day cadence while giving each age 52 or 53 actual weeks.
export function lifeRows(birth: Date) {
  const firstWeek = (age: number) =>
    Math.ceil(daysBetween(birth, birthday(birth, birth.getUTCFullYear() + age)!) / 7)
  return Array.from({ length: DEFAULTS.LIFESPAN }, (_, age) => {
    const first = firstWeek(age)
    return { age, first, count: firstWeek(age + 1) - first }
  })
}
