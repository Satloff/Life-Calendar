import { yearProgress } from '../../lib/calendar'
import type { Artwork } from '../../lib/composition'
import { yearView } from '../../lib/year-view'
import { grid } from '../../lib/grid'
import { orbitAccent, themes, type Theme } from '../../lib/themes'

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
      wallpaper: (date: Date, colors: Theme, birth: Date | null, notes: boolean) => Artwork
    }
)

export const studyPalette = (i: number) => (i % 2 ? themes.midnight : themes.paper)

export function render(study: Study, date: Date, color: Theme, notes = true, birth: Date | null = null) {
  if ('wallpaper' in study) return study.wallpaper(date, color, birth, notes)
  const { year, day, total } = yearProgress(date)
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
  return yearView(art, date, color, birth, notes, study.summary?.(position))
}
