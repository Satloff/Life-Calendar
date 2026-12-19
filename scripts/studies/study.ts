import { yearProgress } from '../../lib/calendar'
import { caption } from '../../lib/caption'
import { dailyNote } from '../../lib/events'
import { grid } from '../../lib/grid'
import { dialGlyph } from '../../lib/font'
import { label } from '../../lib/label'
import { orbitAccent, themes, type Theme } from '../../lib/themes'

type Summary = [primary: string, secondary: string]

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

export interface Position {
  date: Date
  birth: Date | null
  year: number
  day: number
  total: number
  month: number
  fraction: number
  lengths: number[]
  color: Theme
  accent: string
}

export const repeat = (n: number, draw: (index: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
export const dot = (x: number, y: number, r: number, ink: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`

export type Study = {
  name: string
  description: string
} & (
  | {
      draw: (position: Position) => string
      summary?: (position: Position) => Summary
    }
  | {
      wallpaper: (date: Date, colors: Theme, birth: Date | null, notes: boolean) => string
    }
)

export const studyPalette = (i: number) => (i % 2 ? themes.midnight : themes.paper)

export function render(study: Study, date: Date, color: Theme, notes = true, birth: Date | null = null) {
  if ('wallpaper' in study) return study.wallpaper(date, color, birth, notes)
  const { year, day, left, total } = yearProgress(date)
  const lengths = grid('months', year).panels.map((p) => p.count)
  const month = date.getUTCMonth()
  const accent = orbitAccent(color)
  const position = {
    date,
    birth,
    year,
    day,
    total,
    month,
    fraction: date.getUTCDate() / lengths[month],
    lengths,
    color,
    accent,
  }
  const art = study.draw(position)
  const info = progressLine(study.summary?.(position) ?? yearSummary(year, left), color)
  return (
    `<g transform="translate(0 ${notes ? 0 : 115})">${art}${info}</g>` +
    (notes ? caption(day, color, dailyNote(date, birth), true) : '')
  )
}
