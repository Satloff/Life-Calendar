import sharp from 'sharp'
import { birthday, lifeProgress, parseDate, yearProgress } from './calendar'
import { DEFAULTS, months, type Layout } from './constants'
import { dailyNote } from './events'
import { lettering } from './font'
import { dayGrid, monthGrid, quarterGrid, weekGrid } from './marks'
import { dial } from './dial'
import { stamp } from './icons'
import { getParams, type WallpaperParams } from './params'
import { themes, type Theme } from './themes'
import { background } from './background'

function splitNote(text: string) {
  if (text.length <= 29) return [text]
  const spaces = Array.from(text.matchAll(/ +/g), (match) => match.index)
  const middle = text.length / 2
  const cut = spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0]
  return cut ? [text.slice(0, cut), text.slice(cut).trim()] : [text]
}

function caption(p: WallpaperParams, day: number, colors: Theme) {
  const note = dailyNote(p.date, p.birthdate)
  const icon = note.icon ?? (['mountain', 'moon', 'leaf', 'sun', 'flower', 'star', 'tree'] as const)[day % 7]
  const date = months[p.date.getUTCMonth()] + ' ' + String(p.date.getUTCDate()).padStart(2, '0')
  const heading = note.anniversaryYear
    ? date + ', ' + note.anniversaryYear
    : date + '  /  DAY ' + String(day).padStart(3, '0')
  const lines = splitNote(note.text)
  const y = lines.length === 1 ? 1104 : 1085
  return [
    `<path stroke="${colors.done}" opacity=".45" stroke-width="2" d="M-373 1030h746"/>`,
    stamp(icon, -375, 1063, 116, colors),
    lettering(heading, -217, y, 31, colors.now, 'left'),
    ...lines.map((line, i) => lettering(line, -217, y + 52 + i * 43, 36, colors.done, 'left', 590)),
  ].join('')
}

function chart(layout: Layout, p: WallpaperParams) {
  const colors = themes[p.theme]
  const { year, day, total, left, percent } = yearProgress(p.date)
  const birth = p.birthdate ?? parseDate(DEFAULTS.BIRTHDATE)!
  const life = layout === 'life' ? lifeProgress(p.date, birth) : null
  const anniversary = birthday(p.birthdate, year)
  const special = anniversary ? yearProgress(anniversary).day - 1 : -1
  const current = day - 1
  const remaining = left === 0 ? 'YEAR COMPLETE' : left + (left === 1 ? ' DAY LEFT' : ' DAYS LEFT')
  const footer = caption(p, day, colors)
  if (layout === 'orbit') {
    return [
      dial(year, current, special, colors),
      lettering(String(year), 0, 393, 48, colors.done),
      lettering(percent + '%', 0, 536, 157, colors.done, 'center', 369, 5),
      lettering(remaining, 0, 621, 36, colors.now),
      footer,
    ].join('')
  }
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
  // Leave 28% for the clock and 18% for the flashlight, camera and home indicator.
  // The extra room below two-line notes allows for modest centered wallpaper zoom.
  const available = p.height * (1 - 0.28 - 0.18)
  const scale = Math.min(p.width / 1000, available / 1200)
  const top = p.height * 0.28 + (available - 1200 * scale) / 2
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${p.height}">
    <g transform="translate(${p.width / 2} ${top}) scale(${scale})">${chart(layout, p)}</g></svg>`)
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
