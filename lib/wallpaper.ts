import sharp from 'sharp'
import { birthday, lifeProgress, parseDate, yearProgress } from './calendar'
import { DEFAULTS, type Layout } from './constants'
import { dailyNote } from './events'
import { lettering } from './font'
import { grid } from './grid'
import { stamp } from './icons'
import { getParams, type WallpaperParams } from './params'
import { themes } from './themes'
import { background } from './background'

function splitNote(text: string) {
  if (text.length <= 39) return [text]
  const spaces = Array.from(text.matchAll(/ +/g), (match) => match.index)
  const middle = text.length / 2
  const cut = spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0]
  return cut ? [text.slice(0, cut), text.slice(cut).trim()] : [text]
}

export function artwork(layout: Layout, p: WallpaperParams) {
  const colors = themes[p.theme]
  const year = yearProgress(p.date)
  const life = layout === 'life' ? lifeProgress(p.date, p.birthdate ?? parseDate(DEFAULTS.BIRTHDATE)!) : null
  const current = life ? life.current : year.day - 1
  const anniversary = birthday(p.birthdate, year.year)
  const special = !life && anniversary ? yearProgress(anniversary).day - 1 : -1
  const note = dailyNote(p.date, p.birthdate)
  const { columns, panels, across, rows } = grid(layout, year.year, life?.cells ?? year.total)
  const down = panels.length / across

  // Compose on a uniform design surface inside the original clock and control insets.
  const scale = Math.min(p.width / 1000, p.height / 2100)
  const top = p.height * 0.28 + (p.height * 0.572 - 1200 * scale) / 2
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${p.height}">`,
    `<g transform="translate(${p.width / 2} ${top}) scale(${scale})">`,
  ]
  const groupGap = across === 3 ? 46 : 80
  const rowGap = 24
  const label = panels.length === 1 ? 0 : 38
  const pitch = Math.min(
    (820 - groupGap * (across - 1)) / (across * columns),
    (950 - rowGap * (down - 1) - label * down) / (rows * down),
  )
  const panelWidth = columns * pitch
  const panelHeight = rows * pitch + label
  const half = (panelWidth * across + groupGap * (across - 1)) / 2
  const startY = 88 + (950 - panelHeight * down - rowGap * (down - 1)) / 2
  const size = pitch * (life ? 0.64 : 0.61)
  const paths = { done: '', now: '', future: '', special: '' }
  let marker = ''
  panels.forEach((panel, n) => {
    const left = -half + (n % across) * (panelWidth + groupGap)
    const y = startY + Math.floor(n / across) * (panelHeight + rowGap)
    if (panel.label) {
      const active = current >= panel.first && current < panel.first + panel.count
      out.push(
        lettering(panel.label, left + pitch * 0.2, y + 23, 28, active ? colors.now : colors.done, 'left'),
      )
    }
    for (let i = 0; i < panel.count; i++) {
      const index = panel.first + i
      const slot = panel.offset + i
      const x = left + ((slot % columns) + 0.5) * pitch
      const cy = y + label + (Math.floor(slot / columns) + 0.5) * pitch
      const state =
        index === special ? 'special' : index === current ? 'now' : index < current ? 'done' : 'future'
      const side = index === current ? pitch * 0.9 : size
      const x0 = (x - side / 2).toFixed(2)
      const y0 = (cy - side / 2).toFixed(2)
      const s = side.toFixed(2)
      paths[state] += `M${x0} ${y0}h${s}v${s}h-${s}z`
      if (index === current) {
        const inner = size / 2
        marker = `<rect x="${x - inner / 2}" y="${cy - inner / 2}" width="${inner}" height="${inner}" fill="${colors.bg}"/>`
      }
    }
  })
  for (const state of Object.keys(paths) as (keyof typeof paths)[]) {
    if (paths[state]) out.push('<path fill="' + colors[state] + '" d="' + paths[state] + '"/>')
  }
  out.push(marker)
  const title = life ? 'LIFE' : String(year.year)
  const counter = life
    ? life.weeks.toLocaleString('en-US') + (life.weeks === 1 ? ' WEEK' : ' WEEKS')
    : 'DAY ' + String(year.day).padStart(3, '0') + ' / ' + year.total
  out.push(
    lettering(title, -half, 40, 38, colors.done, 'left', half - 58),
    lettering(counter, half, 40, 32, colors.done, 'right', half - 58),
  )
  if (note.icon) out.push(stamp(note.icon, -24, 0, 48, colors.now))
  const summary = life
    ? life.percent.toFixed(1) + '% to age ' + DEFAULTS.LIFESPAN
    : year.left === 0
      ? 'Year complete   100%'
      : year.left + (year.left === 1 ? ' day' : ' days') + ' left   ' + year.percent + '%'
  const lines = splitNote(note.text)
  out.push(lettering(summary, 0, lines.length === 2 ? 1090 : 1110, 38, colors.now))
  lines.forEach((line, index) =>
    out.push(
      lettering(
        line,
        0,
        1182 - (lines.length - 1 - index) * 40,
        note.icon ? 37 : 33,
        colors.done,
        'center',
        880,
      ),
    ),
  )
  out.push('</g></svg>')
  return Buffer.from(out.join(''))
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
