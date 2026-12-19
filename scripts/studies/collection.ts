import { yearProgress } from '../../lib/calendar'
import { caption } from '../../lib/caption'
import { dailyNote } from '../../lib/events'
import { grid } from '../../lib/grid'
import { label } from '../../lib/label'
import { orbitAccent, themes, type Theme } from '../../lib/themes'

const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' })

interface Position {
  month: number
  fraction: number
  lengths: number[]
  color: Theme
  accent: string
}

const repeat = (n: number, draw: (index: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
const dot = (x: number, y: number, r: number, ink: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`

function switchback({ month, fraction, lengths, color: c, accent }: Position) {
  // Twelve straight runs, with the turn between months.
  const step = 56,
    half = 325
  const direction = (i: number) => (i % 2 ? -1 : 1)
  const x = (i: number, at: number) => direction(i) * half * (2 * at - 1)
  const y = (i: number) => 96 + step * i
  const route = (stop: number, until: number) =>
    `M${-half} ${y(0)}` +
    repeat(stop + 1, (i) =>
      i === stop ? 'H' + x(i, until) : `H${x(i, 1)}a28 28 0 0 ${i % 2 ? 0 : 1} 0 ${step}`,
    )
  const background = route(11, 1)
  const track = (d: string, ink: string) =>
    `<path fill="none" stroke="${ink}" stroke-width="28" stroke-linecap="round" d="${d}"/>`
  const days = repeat(12, (i) =>
    repeat(lengths[i], (j) => dot(x(i, (j + 0.5) / lengths[i]), y(i), 3.4, c.bg)),
  )
  const today = x(month, fraction - 0.5 / lengths[month])
  return (
    track(background, c.future) +
    track(route(month, fraction), c.done) +
    days +
    dot(today, y(month), 26, c.bg) +
    dot(today, y(month), 21, accent)
  )
}

function ridgeline({ month, fraction, color: c, accent }: Position) {
  const ridge = (i: number, x: number) => {
    const t = x / 390
    const envelope = Math.cos((t * Math.PI) / 2)
    const peak = (offset: number, width: number) => Math.exp(-(((t - offset) / width) ** 2))
    return (
      329 +
      i * 36 -
      (191 * peak(-0.18 + i * 0.039, 0.39) +
        96 * peak(0.46 - i * 0.034, 0.25) +
        74 * peak(-0.58, 0.25) +
        envelope *
          (16 * Math.sin(14 * t + 0.38 * i) +
            9 * Math.cos(31 * t - 0.4 * i) +
            4 * Math.sin(64 * t + i * 0.6)))
    )
  }
  const sunX = 646 * (fraction - 0.5)
  return repeat(12, (i) => {
    const path = repeat(157, (j) => {
      const x = j * 5 - 390
      return (j ? 'L' : 'M') + x + ' ' + ridge(i, x).toFixed(1)
    })
    const ink = i <= month ? c.done : c.future
    return (
      (i === month ? dot(sunX, ridge(i, sunX) - 26, 61, accent) : '') +
      `<path fill="${c.bg}" d="${path}V780H-390Z"/><path d="${path}" stroke="${ink}" stroke-width="${i === month ? 8 : 5}" fill="none" stroke-linejoin="round"/>`
    )
  })
}

function folio({ month, fraction, color: c, accent }: Position) {
  // Work from the bottom up so that the next sheet covers part of the last.
  const travel = 68 + 84 * fraction
  return repeat(12, (i) => {
    const active = i === month
    const ink = active ? accent : i < month ? c.done : c.bg
    const edge = active ? accent : i < month ? c.bg : c.done
    const offset = active ? travel : 0
    const y = 535 - i * 29 + offset * 0.48 + (i <= month ? 18 : 0)
    return `<g transform="translate(${offset - travel / 2} ${y})">
      <path d="M0 -158L328 0L0 158L-328 0Z" stroke="${edge}" stroke-linejoin="round" stroke-width="${i < month ? 7 : 5}" fill="${ink}"/>
      ${active ? `<g transform="translate(164 72) rotate(-25.72)">${label(String(month + 1).padStart(2, '0'), 0, -22, 48, c.bg, 1, -1)}</g>` : ''}
    </g>`
  })
}

function phase({ month, fraction, color: c, accent }: Position) {
  const r = 85
  return repeat(12, (i) => {
    const x = ((i % 4) - 1.5) * 202
    const y = 400 + (Math.floor(i / 4) - 1) * 210
    if (i < month) return dot(x, y, r, c.done)
    if (i > month)
      return `<circle cx="${x}" cy="${y}" r="${r - 2}" fill="none" stroke="${c.future}" stroke-width="4"/>`
    // The area on the left of the curved boundary grows in proportion to the elapsed days.
    const rx = Math.abs(2 * fraction - 1) * r
    return `<g transform="translate(${x} ${y})">
      ${dot(0, 0, r, c.future)}
      <path d="M0 ${-r} A${r} ${r} 0 0 0 0 ${r} A${rx} ${r} 0 0 ${fraction < 0.5 ? 1 : 0} 0 ${-r}Z" fill="${accent}"/>
    <circle r="${r - 2}" fill="none" stroke="${accent}" stroke-width="5"/>
    </g>`
  })
}

export const collection = [
  {
    name: 'Switchback',
    description: 'Each row is a month. Follow the dot around the bends.',
    draw: switchback,
  },
  {
    name: 'Ridgeline',
    description: 'One ridge per month. The sun travels across the current ridge from left to right.',
    draw: ridgeline,
  },
  {
    name: 'Folio',
    description: 'The current sheet slides out a little farther each day. Finished months stack up in ink.',
    draw: folio,
  },
  {
    name: 'Phase',
    description: 'Each disc is a month. The current one fills as its days pass.',
    draw: phase,
  },
]

export const studyPalette = (i: number) => (i % 2 ? themes.midnight : themes.paper)

export function renderStudy(index: number, date: Date, color: Theme, notes = true) {
  const { year, day, left } = yearProgress(date)
  const lengths = grid('months', year).panels.map((p) => p.count)
  const month = date.getUTCMonth()
  const accent = orbitAccent(color)
  const art = collection[index].draw({
    month,
    fraction: date.getUTCDate() / lengths[month],
    lengths,
    color,
    accent,
  })
  const remaining = left === 0 ? 'Year complete' : left + (left === 1 ? ' day left' : ' days left')
  const info = label(monthName.format(date) + '  ·  ' + remaining, 0, 871, 44, color.done, 0.9, -0.7, 737)
  return (
    `<g transform="translate(0 ${notes ? 0 : 115})">${art}${info}</g>` +
    (notes ? caption(day, color, dailyNote(date, null), true) : '')
  )
}
