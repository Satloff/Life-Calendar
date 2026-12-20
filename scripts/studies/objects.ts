import { cassette, portico, matches } from '../../lib/designs/objects'
import { label } from '../../lib/label'
import { dot, repeat, type Position, type Study } from '../../lib/designs/study'

function cairn({ month, fraction, color: c, accent }: Position) {
  const stones = [
    [0, 333, 68],
    [-13, 301, 54],
    [8, 256, 69],
    [-25, 218, 40],
    [16, 239, 64],
    [3, 189, 49],
    [-18, 168, 63],
    [18, 160, 46],
    [-7, 128, 57],
    [20, 107, 50],
    [-4, 87, 46],
    [12, 51, 40],
  ]
  let base = 745
  return stones
    .map(([x, r, height], i) => {
      const h = height * 0.84
      const tilt = Math.sin(i * 11.7) * 3.4
      const path = `M${-r} 0 C${-r} ${-h * 0.65} ${-r * 0.47} ${-h} ${r * 0.18 * Math.sin(i * 1.6)} ${-h}
      S${r} ${-h * 0.52} ${r} 0 C${r} ${h * 0.28} ${-r} ${h * 0.28} ${-r} 0Z`
      const y = base - h * 0.2
      base -= h * 1.2 + 5
      const active = i === month
      const stone = active ? accent : i < month ? c.done : c.future
      return `<g transform="translate(${x} ${y}) rotate(${tilt})">
      <path d="${path}" fill="${stone}"/>
      ${active ? dot((fraction - 0.5) * r * 1.32, -h * 0.29, 9, c.bg) : ''}
    </g>`
    })
    .join('')
}

type Point = [number, number]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// Space the dates by distance along the Bézier path, including the loop.
function route() {
  const segments: Point[][] = [
    [
      [-340, 694],
      [-158, 746],
      [196, 401],
      [81, 258],
    ],
    [
      [81, 258],
      [-65, 77],
      [-368, 507],
      [-61, 498],
    ],
    [
      [-61, 498],
      [117, 493],
      [280, 311],
      [333, 127],
    ],
  ]
  const samples = [{ x: -340, y: 694, s: 0 }]
  for (const [a, b, c, d] of segments) {
    for (let j = 1; j <= 120; j++) {
      const t = j / 120,
        u = 1 - t
      const coord = (i: number) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]
      const x = coord(0),
        y = coord(1),
        prev = samples[samples.length - 1]
      samples.push({ x, y, s: prev.s + Math.hypot(x - prev.x, y - prev.y) })
    }
  }
  const total = samples[samples.length - 1].s
  return (fraction: number) => {
    const s = fraction * total
    const i = samples.findIndex((point, i) => i > 0 && point.s >= s)
    const a = samples[i - 1],
      b = samples[i]
    const t = (s - a.s) / (b.s - a.s)
    return {
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
    }
  }
}
const locate = route()
function flight({ day, total, color: c, accent, lengths }: Position) {
  const f = day / total
  const plane = locate(f)
  const dashes = repeat(76, (i) => {
    const t = i / 75
    const { x, y } = locate(t)
    if (Math.hypot(x - plane.x, y - plane.y) < 78) return ''
    return dot(x, y, 5, t <= f ? c.done : c.future)
  })
  let n = 0
  const stops = lengths
    .map((len) => {
      n += len
      const { x, y } = locate(n / total)
      if (Math.hypot(x - plane.x, y - plane.y) < 78) return ''
      return dot(x, y, 20, c.bg) + dot(x, y, 14, n <= day ? c.done : c.future) + dot(x, y, 7, c.bg)
    })
    .join('')
  return (
    dashes +
    stops +
    `<g transform="translate(${plane.x} ${plane.y}) rotate(${plane.angle})">
    <path fill="${accent}" d="M91 0L-89 -69L-59 -4L-89 69Z"/>
    <path fill="${c.done}" d="M91 0L-59 -4L-69 26Z"/>
    <path fill="${c.bg}" d="M91 0L-89 69L-68 13Z" opacity=".36"/>
  </g>`
  )
}

function signal({ day, total, color: c, accent }: Position) {
  const x = 810 * (day / total - 0.5)
  return (
    repeat(Math.ceil(total / 7), (i) => {
      const t = (i * 7) / total
      const wave = (at: number, w: number) => Math.exp(-(((t - at) / w) ** 2))
      const amplitude =
        14 +
        73 * wave(0.105, 0.045) +
        179 * wave(0.26, 0.07) +
        313 * wave(0.44, 0.068) +
        242 * wave(0.65, 0.09) +
        111 * wave(0.853, 0.06)
      const height = amplitude * (0.81 + 0.19 * Math.cos(1.42 * i))
      const cx = lerp(-405, 405, t)
      return `<path d="M${cx} ${406 - height}v${2 * height}" stroke="${cx < x ? c.done : c.future}" stroke-width="10" stroke-linecap="round"/>`
    }) +
    `<path d="M${x} 110V710" stroke="${accent}" stroke-width="7"/>` +
    dot(x, 108, 17, accent)
  )
}

function grove({ color: c, month, fraction, accent }: Position) {
  // A twelve-tree forest. The current tree grows from a sapling to its final height.
  const trees = [
    [-347, 182],
    [-271, 265],
    [-215, 190],
    [-166, 392],
    [-100, 264],
    [-58, 426],
    [32, 412],
    [104, 340],
    [158, 219],
    [210, 330],
    [288, 208],
    [350, 155],
  ]
  const ground = (x: number) => 653 - 44 * Math.cos(x * 0.012 + 1)
  const tree = (i: number) => {
    const [x, tall] = trees[i]
    const h = i === month ? tall * (0.28 + 0.72 * fraction) : tall
    const y = ground(x)
    const width = 27 + h * 0.12
    return `<g transform="translate(${x} ${y})" fill="${i === month ? accent : i < month ? c.done : c.future}">
      <path d="M-6 0V${-h * 0.16}H${-width}L0 ${-h}L${width} ${-h * 0.16}H6V0Z"/>
    </g>`
  }
  const silhouettes = repeat(12, (i) => (i === month ? '' : tree(i)))
  const t = (month + fraction) / 12
  return (
    dot(-293 + 586 * t, 223 - 130 * Math.sin(Math.PI * t), 64, accent) +
    silhouettes +
    tree(month) +
    `<path d="${repeat(157, (j) => {
      const x = j * 5 - 390
      return (j ? 'L' : 'M') + x + ' ' + ground(x)
    })}" stroke="${c.done}" fill="none" stroke-width="6"/>`
  )
}

function meter({ month, fraction, color: c, accent }: Position) {
  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
  const angle = (step: number) => step * 10 - 60
  const polar = (deg: number, r: number) => [
    Math.sin((deg * Math.PI) / 180) * r,
    -Math.cos((deg * Math.PI) / 180) * r,
  ]
  const a = angle(month + fraction)
  return `<g transform="translate(0 592)">
    ${repeat(121, (i) => {
      const deg = angle(i / 10)
      const line = i % 10 === 0 ? 57 : i % 5 === 0 ? 39 : 25
      return `<path transform="rotate(${deg})" d="M0 -470v${line}" stroke="${deg <= a ? c.done : c.future}" stroke-width="${i % 10 === 0 ? 6 : 3}"/>`
    })}
    ${repeat(12, (i) => {
      const [x, y] = polar(angle(i + 0.5), 368)
      return label(monthNames[i], x, y + 9, 26, i === month ? accent : c.done, 1, 0, 55)
    })}
    <path transform="rotate(${a})" d="M-11 0L-6 -339H6L11 0Z M-5 -397L-4 -482H4L5 -397Z" fill="${accent}"/>
    ${dot(0, 0, 56, c.done)}${dot(0, 0, 32, c.bg)}${dot(0, 0, 18, accent)}
  </g>`
}

export const objects: Study[] = [
  cassette,
  portico,
  {
    name: 'Cairn',
    description: 'A stone for each month. The dot crosses the current stone from left to right.',
    draw: cairn,
  },
  matches,

  {
    name: 'Flight',
    description: 'A paper plane follows a dotted path. Each ring marks the end of a month.',
    draw: flight,
  },
  {
    name: 'Signal',
    description: 'A week per bar. The playhead moves from January on the left to December on the right.',
    draw: signal,
  },
  {
    name: 'Grove',
    description: 'One tree grows each month. The sun crosses the forest over the course of the year.',
    draw: grove,
  },
  {
    name: 'Meter',
    description: 'The needle sweeps from January to December, crossing one mark every few days.',
    draw: meter,
  },
]
