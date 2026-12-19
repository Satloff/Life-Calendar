import sharp from 'sharp'
import { birthday, lifeProgress, parseDate, yearProgress } from './calendar'
import { DEFAULTS, type Layout } from './constants'
import { dailyNote } from './events'
import { lettering } from './font'
import { dayGrid, monthGrid, quarterGrid, weekGrid } from './marks'
import { compose } from './composition'
import { dial } from './dial'
import { caption } from './caption'
import { getParams, type WallpaperParams } from './params'
import { themes } from './themes'
import { background } from './background'

function chart(layout: Layout, p: WallpaperParams) {
  const colors = themes[p.theme]
  const { year, day, total, left, percent } = yearProgress(p.date)
  const birth = p.birthdate ?? parseDate(DEFAULTS.BIRTHDATE)!
  const life = layout === 'life' ? lifeProgress(p.date, birth) : null
  const anniversary = birthday(p.birthdate, year)
  const special = anniversary ? yearProgress(anniversary).day - 1 : -1
  const current = day - 1
  const remaining = left === 0 ? 'YEAR COMPLETE' : left + (left === 1 ? ' DAY LEFT' : ' DAYS LEFT')
  const footer =
    layout === 'orbit' && !p.notes
      ? ''
      : caption(day, colors, dailyNote(p.date, p.birthdate), layout === 'orbit')
  if (layout === 'orbit') return dial(p.date, colors, special, p.notes) + footer
  const summary = life
    ? life.weeks.toLocaleString('en-US') + (life.weeks === 1 ? ' WEEK' : ' WEEKS')
    : remaining
  const heading = life ? 'LIFE' : String(year)
  const fraction = (life ? life.percent.toFixed(1) : percent) + '%'
  const marks = life
    ? weekGrid(birth, life.current, colors)
    : layout === 'months'
      ? monthGrid(year, current, special, colors)
      : layout === 'quarters'
        ? quarterGrid(year, current, special, colors)
        : dayGrid(total, current, special, colors)
  return [
    lettering(heading, -380, 90, 116, colors.done, 'left', 360, 4),
    lettering(fraction, 374, 47, 58, colors.now, 'right'),
    lettering(summary, 374, 93, 34, colors.done, 'right'),
    marks,
    footer,
  ].join('')
}

export function artwork(layout: Layout, p: WallpaperParams) {
  return Buffer.from(compose(p.width, p.height, chart(layout, p)))
}

export async function wallpaper(req: Request, layout: Layout) {
  const p = getParams(req.url)
  const color = themes[p.theme].bg
  const base = await background(p.bg, p.width, p.height, color)
  const canvas = base
    ? sharp(base)
    : sharp({ create: { width: p.width, height: p.height, channels: 3, background: color } })
  const image = await canvas
    .composite([{ input: artwork(layout, p) }])
    .png()
    .toBuffer()
  return new Response(new Uint8Array(image), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
