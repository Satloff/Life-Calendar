import { months } from './constants'
import { grid } from './grid'
import { yearProgress } from './calendar'
import { dialGlyph } from './font'
import { orbitAccent, type Theme } from './themes'

// The year starts at twelve o'clock. Equal month sectors make a familiar dial.
// Keep a visible gap between December and January, even after the final day.
export function dialTicks(year: number) {
  return grid('months', year).panels.flatMap(({ first, count }, month) =>
    Array.from({ length: count }, (_, i) => ({
      index: first + i,
      angle: month * 30 + 1 + ((i + 0.5) * 28) / count,
      long: (i + 1) % 5 === 0,
    })),
  )
}

function polar(radius: number, degrees: number) {
  const a = (degrees * Math.PI) / 180
  return [radius * Math.sin(a), -radius * Math.cos(a)]
}

// Use the same outlines for the PNG and offline dial, with no client font or
// network request. Constrain the longest labels (100% and Year complete).
function label(
  text: string,
  x: number,
  y: number,
  size: number,
  ink: string,
  weight: number,
  tracking: number,
  max = Infinity,
) {
  const letters = Array.from(text, dialGlyph)
  const advance = (tracking * 1000) / size
  const width = letters.reduce((sum, g) => sum + g.width + advance, -advance)
  const scale = Math.min(size / 1000, max / width)
  let cursor = -width / 2
  const parts = letters.map(({ width, path }) => {
    const start = cursor
    cursor += width + advance
    return path ? `<path transform="translate(${start} 0)" d="${path}"/>` : ''
  })
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${ink}" stroke="${ink}" stroke-width="${(weight * 1000) / size}" stroke-linejoin="round">${parts.join('')}</g>`
}

export function dial(date: Date, colors: Theme, special = -1, notes = false) {
  const { year, day, percent, left } = yearProgress(date)
  const active = orbitAccent(colors)
  const paths = { done: '', future: '' }
  let markers = ''
  for (const { index, angle, long } of dialTicks(year)) {
    const today = index === day - 1
    const birthday = index === special
    const outer = today ? 456 : 419
    const inner = today ? 324 : long ? 330 : 346
    const [x1, y1] = polar(inner, angle)
    const [x2, y2] = polar(outer, angle)
    const line = `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`
    if (today || birthday) {
      const ink = birthday ? colors.special : active
      markers += `<path stroke="${ink}" stroke-width="${today ? 7 : 5}" d="${line}"/>`
      const [cx, cy] = polar(today ? 461 : 433, angle)
      markers += `<circle fill="${ink}" cx="${cx}" cy="${cy}" r="${today ? 12 : 7}"/>`
    } else {
      paths[index < day - 1 ? 'done' : 'future'] += line
    }
  }
  const labels = months.map((name, i) => {
    const [x, y] = polar(274, i * 30 + 15)
    const current = i === date.getUTCMonth()
    return label(name, x, y + 11, 32, current ? active : colors.done, current ? 1.55 : 0.53, 0.08)
  })
  const remaining = left === 0 ? 'Year complete' : left + (left === 1 ? ' day left' : ' days left')
  return `<g transform="translate(0 ${notes ? 488 : 552})" fill="none">
    <path stroke="${colors.future}" stroke-width="2.9" d="${paths.future}"/>
    <path stroke="${colors.done}" stroke-width="4.1" d="${paths.done}"/>
    ${markers}${labels.join('')}
    ${label(String(year), 0, -97, 43, colors.done, 0.9, 0)}
    ${label(percent + '%', 0, 51, 143, colors.done, 5, -4.7, 340)}
    ${label(remaining, 0, 130, 42, colors.done, 0.85, -1.2, 335)}
  </g>`
}
