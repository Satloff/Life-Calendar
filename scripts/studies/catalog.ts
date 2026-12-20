import { macintosh, editions } from '../../lib/computer/macintosh'
import { birthday, lifeProgress, parseDate, yearProgress } from '../../lib/calendar'
import { DEFAULTS } from '../../lib/constants'
import { label } from '../../lib/label'
import { dayGrid, monthGrid, quarterBands, weekGrid } from '../../lib/marks'
import { quarters } from '../../lib/quarters'
import { orbit } from '../../lib/orbit'
import { studies } from './art'
import { collection } from './collection'
import { favorites as earlierPicks, latest } from './mix'
import { objects } from './objects'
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
  // Left-aligned grid captions are decade numbers or quarter labels and percentages.
  const width = size * (align === 'center' ? 2.34 : text.endsWith('%') ? 2.65 : 1.36)
  return label(text, align === 'left' ? x + width / 2 : x, y, size, ink, 1, -0.4, width)
}
const sampleBirth = parseDate(DEFAULTS.BIRTHDATE)!
const gridArt =
  (layout: 'days' | 'months' | 'bands' | 'life') =>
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
          : layout === 'bands'
            ? quarterBands(year, day - 1, special, ink, gridLabel)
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

const framing: Record<string, [number, number, string]> = {
  Chronograph: [488, 0.79, 'Two small hands track the weekday and the day of the month.'],
  Summit: [500, 0.88, 'The trail climbs from base camp to the summit on December 31.'],
  Tide: [480, 0.87, 'The water rises each day. The pointer marks the waterline.'],
  Bloom: [491, 0.96, 'A new seed opens each day, from the center out.'],
  Hourglass: [491, 0.97, 'Each grain above the neck is a day left in the year.'],
}
const originals: Study[] = studies
  .filter(([name]) => name !== 'Orbit')
  .map(([name, , art]) => {
    const [center, scale, description] = framing[name]
    return {
      name,
      description,
      draw: ({ date, color }) =>
        `<g transform="translate(0 410) scale(${scale}) translate(0 ${-center})">${art(date, color, true)}</g>`,
    }
  })
const favorites = [...earlierPicks, ...latest.filter((item) => item.name === 'Gondola')]
const computers: Study[] = editions.map((edition) => ({
  name: edition,
  description:
    edition === 'Classic'
      ? 'The bar fills one day at a time. Look for birthday and holiday greetings on the screen.'
      : 'The case wears down through the year and starts fresh on January 1.',
  wallpaper: (date, colors, birth, facts, options) =>
    macintosh(date, birth, edition, { count: true, ...options, colors, facts }),
}))
export const core = [...calendars, ...favorites, ...computers]
export const groups: Record<string, Study[]> = {
  Calendars: calendars,
  Favorites: favorites,
  Computers: computers,
  Originals: originals,
  'First studies': [...collection, ...objects].filter((item) => !favorites.includes(item)),
  'Latest studies': [
    ...latest.filter((item) => !favorites.includes(item)),
    {
      name: 'Bands',
      description: 'Each band spans three months. The columns follow calendar weeks.',
      draw: gridArt('bands'),
    },
  ],
}
export const catalog = Object.values(groups).flat()
