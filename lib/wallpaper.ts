import sharp from 'sharp'
import { birthday, lifeProgress, parseDate, yearProgress } from './calendar'
import { DEFAULTS, isComputer, type Layout } from './constants'
import { dailyNote } from './events'
import { lettering } from './font'
import { dayGrid, monthGrid, weekGrid } from './marks'
import { compose } from './composition'
import { quarters } from './quarters'
import { orbit } from './orbit'
import { caption } from './caption'
import { getParams, type WallpaperParams } from './params'
import { themes } from './themes'
import { macintosh } from './computer/macintosh'
import { paint } from './computer/palette'
import type { Print } from './computer/instant-print'
import { background, instantPhoto } from './background'

function palette(layout: Layout, p: WallpaperParams) {
  return isComputer(layout) && p.color ? paint(p.color) : themes[p.theme]
}

function chart(layout: Layout, p: WallpaperParams, photo?: Print) {
  const colors = palette(layout, p)
  if (isComputer(layout))
    return macintosh(p.date, p.birthdate, layout === 'wear' ? 'Wear' : 'Classic', {
      count: true,
      facts: !p.hideFacts,
      colors,
      photo,
    })
  if (layout === 'orbit') return orbit(p.date, colors, p.birthdate, p.notes)
  if (layout === 'quarters') return quarters(p.date, colors, p.birthdate, true)
  const { year, day, total, left, percent } = yearProgress(p.date)
  const birth = p.birthdate ?? parseDate(DEFAULTS.BIRTHDATE)!
  const life = layout === 'life' ? lifeProgress(p.date, birth) : null
  const anniversary = birthday(p.birthdate, year)
  const special = anniversary ? yearProgress(anniversary).day - 1 : -1
  const current = day - 1
  const remaining = left === 0 ? 'YEAR COMPLETE' : left + (left === 1 ? ' DAY LEFT' : ' DAYS LEFT')
  const footer = caption(day, colors, dailyNote(p.date, p.birthdate))
  const summary = life
    ? life.weeks.toLocaleString('en-US') + (life.weeks === 1 ? ' WEEK' : ' WEEKS')
    : remaining
  const heading = life ? 'LIFE' : String(year)
  const fraction = (life ? life.percent.toFixed(1) : percent) + '%'
  const marks = life
    ? weekGrid(birth, life.current, colors)
    : layout === 'months'
      ? monthGrid(year, current, special, colors)
      : dayGrid(total, current, special, colors)
  return [
    lettering(heading, -380, 90, 116, colors.done, 'left', 360, 4),
    lettering(fraction, 374, 47, 58, colors.now, 'right'),
    lettering(summary, 374, 93, 34, colors.done, 'right'),
    marks,
    footer,
  ].join('')
}

export function artwork(layout: Layout, p: WallpaperParams, photo?: Print) {
  return Buffer.from(compose(p.width, p.height, chart(layout, p, photo)))
}

export async function wallpaper(req: Request, layout: Layout) {
  const p = getParams(req.url)
  const color = palette(layout, p).bg
  const print = isComputer(layout) ? await instantPhoto(p.bg) : undefined
  return pngResponse(p, color, artwork(layout, p, print), isComputer(layout))
}

export async function pngResponse(p: WallpaperParams, color: string, svg: Buffer, computer: boolean) {
  const base = computer ? undefined : await background(p.bg, p.width, p.height, color)
  const canvas = base
    ? sharp(base)
    : sharp({ create: { width: p.width, height: p.height, channels: 3, background: color } })
  const image = await canvas
    .composite([{ input: svg }])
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
