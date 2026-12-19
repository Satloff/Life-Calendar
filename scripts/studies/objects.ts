import { birthday } from '../../lib/calendar'
import { label } from '../../lib/label'
import { dot, repeat, type Position, type Study } from './study'

// The visible area of the tape (after subtracting the hub) is proportional to its length.
function cassette({ day, total, month, fraction, year, color: c, accent }: Position) {
  const elapsed = day / total
  const reel = (x: number, amount: number) => {
    const radius = Math.sqrt(60 ** 2 + amount * (122 ** 2 - 60 ** 2))
    const angle = Math.sign(x) * radius * 13
    return `<g transform="translate(${x} 422)">
      ${dot(0, 0, radius, c.done)}${dot(0, 0, 58, c.bg)}${dot(0, 0, 39, c.done)}
      <g transform="rotate(${angle})" fill="${c.bg}">${repeat(6, (i) => `<rect x="-6" y="-43" width="12" height="18" transform="rotate(${i * 60})"/>`)}</g>
    </g>`
  }
  return `<rect x="-422" y="159" width="844" height="525" rx="38" fill="${c.done}"/>
    <rect x="-383" y="196" width="766" height="376" rx="16" fill="${c.bg}"/>
    <rect x="-353" y="214" width="72" height="66" rx="7" fill="${c.done}"/>
    ${label(month < 6 ? 'A' : 'B', -317, 267, 54, c.bg, 3, 0)}
    ${label(String(year), 239, 268, 69, c.done, 3, -2)}
    ${repeat(12, (i) => `<rect x="${-244 + 30 * i}" y="242" width="23" height="13" fill="${i < month ? c.done : c.future}"/>`)}
    ${dot(-244 + month * 30 + 23 * fraction, 248, 14, c.bg)}${dot(-244 + month * 30 + 23 * fraction, 248, 11, accent)}
    <path stroke="${accent}" stroke-width="80" d="M-383 422H383"/>
    <rect x="-310" y="290" width="620" height="263" rx="131" fill="${c.future}"/>
    ${reel(-172, 1 - elapsed)}${reel(172, elapsed)}
    ${repeat(13, (i) => dot((i - 6) * 7, 422, i % 3 === 0 ? 4.5 : 2.5, c.bg))}
    <path d="M-260 681l24 -78h472l24 78Z" fill="${c.bg}"/>
    ${[-1, 1].map((i) => dot(i * 176, 648, 19, c.done) + dot(i * 100, 637, 11, c.done)).join('')}
    ${[-1, 1].map((i) => dot(i * 390, 650, 9, c.bg) + dot(i * 401, 187, 7, c.bg)).join('')}`
}

function portico({ month, fraction, color: c, accent }: Position) {
  // Walk from the lower left up the jamb, around the arch, and down the right.
  return repeat(12, (i) => {
    const r = 365 - i * 28
    const base = 744,
      rise = 308
    const arc = `M${-r} ${base}v${-rise}a${r} ${r} 0 0 1 ${2 * r} 0v${rise}`
    const length = rise * 2 + Math.PI * r
    const line = (color: string, dash = '') =>
      `<path d="${arc}" fill="none" stroke="${color}" stroke-width="19" ${dash}/>`
    if (i !== month) return line(i < month ? c.done : c.future)
    const d = length * fraction
    const t = (d - rise) / r
    const [x, y] =
      d < rise
        ? [-r, base - d]
        : length - d < rise
          ? [r, base - (length - d)]
          : [-r * Math.cos(t), base - rise - r * Math.sin(t)]
    return line(c.future) + line(accent, `stroke-dasharray="${d} ${length}"`) + dot(x, y, 14, accent)
  })
}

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

function birthdayCandle(x: number, top: number, wick: string, wax: string) {
  const height = 696 - top - 26
  return `<g data-celebration="birthday" transform="translate(${x} ${top})">
    <rect x="-21" y="26" width="42" height="${height}" rx="5" fill="${wax}"/>
    <path fill="#fff5de" d="${repeat(Math.floor(height / 46), (i) => `M-21 ${height + 22 - 46 * i}l42 -24v-18l-42 24Z`)}"/>
    <path d="M0 27Q3 11 -3 -7" fill="none" stroke="${wick}" stroke-width="7" stroke-linecap="round"/>
    <path d="M0 3C-69 -12 -5 -90 -9 -155C17 -113 64 -16 0 3Z" fill="#ff7618"/>
    <path d="M0 0Q-35 -15 5 -83Q31 -18 0 0Z" fill="#ffce51"/>
  </g>`
}

function matches({ month, fraction, color: c, accent, date, birth, year }: Position) {
  const celebrating = birthday(birth, year)?.getTime() === date.getTime()
  return repeat(12, (i) => {
    const x = (i - 5.5) * 65
    const spent = i < month,
      lit = i === month
    const top = spent ? 512 + Math.sin(i * 41) * 42 : lit ? 246 + 240 * fraction : 245
    if (lit && celebrating) return birthdayCandle(x, top, c.done, accent)
    return `<g transform="translate(${x} 0)">
      <path d="M0 696V${top}" stroke="${spent ? c.done : c.future}" stroke-width="23"/>
      ${
        spent
          ? `<path d="M0 ${top + 36}q-3 -56 ${i % 2 ? 14 : -14} -78" stroke="${c.done}" stroke-width="24" stroke-linecap="round" fill="none"/>`
          : lit
            ? `<g transform="translate(0 ${top})">
        <path d="M0 6C-79 -15 -5 -103 -15 -155C30 -113 64 -14 0 6" fill="${accent}"/>
        <path d="M0 2Q-34 -11 6 -76Q32 -17 0 2" fill="#ffbf45"/>
        <path d="M0 41v-46" stroke="${c.done}" stroke-width="22" stroke-linecap="round"/>
      </g>`
            : `<rect x="-19" y="189" width="38" height="73" rx="19" fill="${c.done}"/>`
      }
    </g>`
  })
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
  {
    name: 'Cassette',
    description: 'The left reel feeds the right. Each day moves another length of tape.',
    draw: cassette,
  },
  {
    name: 'Portico',
    description: 'January is the outer arch. Each day traces a little more of this month’s arch.',
    draw: portico,
  },
  {
    name: 'Cairn',
    description: 'A stone for each month. The dot crosses the current stone from left to right.',
    draw: cairn,
  },
  {
    name: 'Matches',
    description: 'A fresh match lights each month. On your birthday it becomes a candle.',
    draw: matches,
  },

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
