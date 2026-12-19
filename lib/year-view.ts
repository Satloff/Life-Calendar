import { yearProgress } from './calendar'
import { caption } from './caption'
import { dailyNote } from './events'
import { dialGlyph } from './font'
import { label } from './label'
import type { Theme } from './themes'

export type Summary = [primary: string, secondary: string]

function yearSummary(year: number, left: number): Summary {
  if (left === 0) return [String(year), 'complete']
  return [left + (left === 1 ? ' day left' : ' days left'), 'in ' + year]
}

// Center the two weights as one line, including when the countdown loses a digit.
function progressLine([primary, secondary]: Summary, color: Theme) {
  const size = 45
  const tracking = -0.7
  const width = (text: string) =>
    Array.from(text).reduce((sum, ch) => sum + (dialGlyph(ch).width * size) / 1000 + tracking, -tracking)
  const gap = secondary.endsWith('%') ? 33 : 13
  const left = label(primary, -(width(secondary) + gap) / 2, 871, size, color.done, 1.45, tracking)
  const right = label(secondary, (width(primary) + gap) / 2, 871, size, color.done, 0.65, tracking)
  return `<g aria-label="${primary} ${secondary}">${left}<g opacity=".72">${right}</g></g>`
}

export function yearView(
  art: string,
  date: Date,
  color: Theme,
  birth: Date | null,
  notes: boolean,
  summary?: Summary,
) {
  const { year, day, left } = yearProgress(date)
  const info = progressLine(summary ?? yearSummary(year, left), color)
  return (
    `<g transform="translate(0 ${notes ? 0 : 115})">${art}${info}</g>` +
    (notes ? caption(day, color, dailyNote(date, birth), true) : '')
  )
}
