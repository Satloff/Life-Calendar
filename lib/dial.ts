import { grid } from './grid'
import { lettering } from './font'
import type { Theme } from './themes'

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

export function dial(year: number, current: number, special: number, colors: Theme) {
  const paths = { done: '', future: '' }
  let markers = ''
  for (const { index, angle, long } of dialTicks(year)) {
    const today = index === current
    const birthday = index === special
    const outer = today ? 449 : 422
    const inner = today ? 301 : long ? 306 : 326
    const [x1, y1] = polar(inner, angle)
    const [x2, y2] = polar(outer, angle)
    const line = `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`
    if (today || birthday) {
      const ink = birthday ? colors.special : colors.now
      markers += `<path stroke="${ink}" stroke-width="6" d="${line}"/>`
      const [cx, cy] = polar(outer + 15, angle)
      markers += `<circle fill="${ink}" cx="${cx}" cy="${cy}" r="${today ? 12 : 8}"/>`
    } else {
      paths[index < current ? 'done' : 'future'] += line
    }
  }
  const labels = grid('months', year).panels.map(({ first, count, label }, i) => {
    const [x, y] = polar(262, i * 30 + 15)
    const active = current >= first && current < first + count
    return lettering(label, x, y + 10, 31, active ? colors.now : colors.done)
  })
  return `<g transform="translate(0 488)" fill="none">
    <path stroke="${colors.future}" stroke-width="3.2" d="${paths.future}"/>
    <path stroke="${colors.done}" stroke-width="4" d="${paths.done}"/>
    ${markers}${labels.join('')}</g>`
}
