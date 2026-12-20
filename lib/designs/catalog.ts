import { macintosh } from '../computer/macintosh'
import { birthday, lifeProgress, parseDate, yearProgress } from '../calendar'
import { DEFAULTS } from '../constants'
import { label } from '../label'
import { dayGrid, monthGrid, weekGrid } from '../marks'
import { quarters } from '../quarters'
import { orbit } from '../orbit'
import { cassette, gondola, matches, portico, switchback } from './objects'
import type { Study, Position } from './study'

// Use the live calendar geometry with the same outlined lettering as the other studies.
const gridLabel = (
  text: string,
  x: number,
  y: number,
  size: number,
  ink: string,
  align: 'left' | 'center' | 'right' = 'center',
) => {
  // Left-aligned grid captions are decade numbers in Life.
  const width = size * (align === 'center' ? 2.34 : 1.36)
  return label(text, align === 'left' ? x + width / 2 : x, y, size, ink, 1, -0.4, width)
}
const sampleBirth = parseDate(DEFAULTS.BIRTHDATE)!
const gridArt =
  (layout: 'days' | 'months' | 'life') =>
  ({ date, birth, year, total, day, color, accent }: Position) => {
    const ink = { ...color, now: accent }
    const anniversary = birthday(birth, year)
    const special = anniversary ? yearProgress(anniversary).day - 1 : -1
    const start = birth ?? sampleBirth
    const chart =
      layout === 'life'
        ? weekGrid(start, lifeProgress(date, start).current, ink, gridLabel)
        : layout === 'months'
          ? monthGrid(year, day - 1, special, ink, gridLabel)
          : dayGrid(total, day - 1, special, ink)
    return `<g transform="translate(0 410) scale(.85) translate(0 -574)">${chart}</g>`
  }
const calendars: Study[] = [
  { name: 'Days', description: 'One square per day. The hollow square marks today.', draw: gridArt('days') },
  {
    name: 'Months',
    description: 'Each month starts on its weekday. Sunday is the first column.',
    draw: gridArt('months'),
  },
  {
    name: 'Life',
    description: 'One week per square over 90 years. The sample starts January 1, 1990.',
    draw: gridArt('life'),
    summary: ({ date, birth }) => {
      const { weeks, percent } = lifeProgress(date, birth ?? sampleBirth)
      return (
        weeks.toLocaleString('en-US') + (weeks === 1 ? ' week' : ' weeks') + '    ' + percent.toFixed(1) + '%'
      )
    },
  },
  {
    name: 'Orbit',
    description: 'One tick per day. Special occasions take over the center.',
    wallpaper: orbit,
  },
  {
    name: 'Quarters',
    description: 'One dot per day in four quarters. Weeks start on Sunday. The ring marks today.',
    wallpaper: quarters,
  },
]

export const deskDesign: Study = {
  name: "Theo's Desk",
  description:
    'The screen tracks your year and lights up on special days. Choose Wear to watch the computer age until January 1.',
  wallpaper: (date, colors, birth, facts, options) =>
    macintosh(date, birth, options?.wear ? 'Wear' : 'Classic', { count: true, ...options, colors, facts }),
}
export const groups: Record<string, Study[]> = {
  Calendars: calendars,
  Favorites: [switchback, portico, cassette, matches, gondola],
  Computers: [deskDesign],
}
export const catalog = Object.values(groups).flat()
