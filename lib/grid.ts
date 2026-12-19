import { calendarDate, daysBetween } from './calendar'
import { months, type Layout } from './constants'

export interface Panel {
  label: string
  first: number
  count: number
  offset: number
}

// All panel indices are zero-based. A calendar week starts on Sunday.
export function grid(layout: Layout, year: number, cells: number) {
  if (layout === 'days' || layout === 'life') {
    const columns = layout === 'days' ? 15 : 52
    return {
      columns,
      across: 1,
      rows: Math.ceil(cells / columns),
      panels: [{ label: '', first: 0, count: cells, offset: 0 }],
    }
  }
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
  return { columns: 7, across: monthly ? 3 : 2, rows: monthly ? 6 : 14, panels }
}
