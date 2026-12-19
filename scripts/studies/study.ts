import { yearProgress } from '../../lib/calendar'
import { caption } from '../../lib/caption'
import { dailyNote } from '../../lib/events'
import { grid } from '../../lib/grid'
import { label } from '../../lib/label'
import { orbitAccent, themes, type Theme } from '../../lib/themes'

const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' })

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
      summary?: (position: Position) => string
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
  const remaining = left === 0 ? 'Year complete' : left + (left === 1 ? ' day left' : ' days left')
  const info = label(
    study.summary?.(position) ?? monthName.format(date) + '    ' + remaining,
    0,
    871,
    44,
    color.done,
    0.9,
    -0.7,
    737,
  )
  return (
    `<g transform="translate(0 ${notes ? 0 : 115})">${art}${info}</g>` +
    (notes ? caption(day, color, dailyNote(date, birth), true) : '')
  )
}
