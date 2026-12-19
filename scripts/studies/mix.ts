import { label } from '../../lib/label'
import { collection } from './collection'
import { objects } from './objects'
import { dot, repeat, type Position, type Study } from './study'

function vinyl({ month, fraction, year, color: c, accent }: Position) {
  // The stylus sits at the intersection of a groove and the tonearm's fixed swing radius.
  const radius = 340 - 19 * (month + fraction)
  const length = 480
  const px = 397,
    py = -242
  const distance = Math.hypot(px, py)
  const swing = Math.acos((length ** 2 + distance ** 2 - radius ** 2) / (2 * length * distance))
  const angle = ((Math.atan2(-py, -px) - swing) * 180) / Math.PI
  return `<g transform="translate(-52 408)">
    ${dot(0, 0, 353, c.done)}
    ${repeat(12, (i) => `<circle r="${330.5 - 19 * i}" fill="none" stroke="${i < month ? c.done : i === month ? accent : c.future}" stroke-width="17"/>`)}
    ${repeat(13, (i) => `<circle r="${340 - 19 * i}" fill="none" stroke="${c.bg}" stroke-width="3"/>`)}
    ${dot(0, 0, 97, accent)}${dot(0, 0, 13, c.bg)}
    ${label(String(year), 0, -30, 39, c.bg, 1, -1)}
    ${repeat(3, (i) => `<rect x="${-40 + i * 8}" y="${31 + i * 9}" width="${80 - i * 16}" height="4" fill="${c.bg}"/>`)}
    <g transform="translate(${px} ${py}) rotate(${angle})">
      <path d="M-62 0H480" stroke="${c.bg}" stroke-width="36"/>
      <path d="M-62 0H480" stroke="${c.done}" stroke-width="18"/>
      <rect x="-84" y="-24" width="55" height="48" rx="5" fill="${c.done}"/>
      ${dot(0, 0, 54, c.bg)}${dot(0, 0, 46, c.done)}${dot(0, 0, 20, c.bg)}
      <rect x="404" y="-26" width="82" height="52" rx="6" stroke="${c.bg}" stroke-width="8" fill="${c.done}"/>
      ${dot(480, 0, 23, c.bg)}${dot(480, 0, 15, accent)}
    </g>
  </g>`
}

function labyrinth({ month, fraction, color: c, accent }: Position) {
  // Each side ends with its quarter turn. December terminates inside the coil.
  const radius = 52
  const directions = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ]
  let x = -331,
    y = 83,
    path = `M${x} ${y}`,
    distance = 0,
    partial = 0
  let px = 0,
    py = 0
  const stops: string[] = []
  for (let i = 0; i < 12; i++) {
    const [dx, dy] = directions[i % 4],
      [nx, ny] = directions[(i + 1) % 4]
    const side = 662 - 112 * Math.floor(i / 2)
    const run = side - (i === 0 || i === 11 ? radius : 2 * radius)
    const arc = i === 11 ? 0 : (Math.PI * radius) / 2
    if (i === month) {
      const along = (run + arc) * fraction
      const a = Math.max(0, along - run) / radius
      const forward = Math.min(run, along) + radius * Math.sin(a)
      const turn = radius * (1 - Math.cos(a))
      px = x + dx * forward + nx * turn
      py = y + dy * forward + ny * turn
      partial = distance + along
    }
    path += `l${dx * run} ${dy * run}`
    x += dx * run
    y += dy * run
    if (arc) {
      path += `a${radius} ${radius} 0 0 1 ${(dx + nx) * radius} ${(dy + ny) * radius}`
      x += (dx + nx) * radius
      y += (dy + ny) * radius
    }
    distance += run + arc
    stops.push(dot(x, y, 8, c.bg))
  }
  return (
    `<g fill="none" stroke-width="66" stroke-linecap="round">
    <path d="${path}" stroke="${c.future}"/>
    <path d="${path}" stroke="${c.done}" stroke-dasharray="${partial} ${distance}"/>
    </g>` +
    stops.join('') +
    dot(px, py, 37, c.bg) +
    dot(px, py, 27, accent)
  )
}

function lift({ month, fraction, color: c, accent }: Position) {
  const x = -336 + 56 * (month + fraction)
  const cable = (x: number) => 217 - 0.43 * x
  const peak = (x: number, y: number, w: number, ink: string) => {
    const h = 704 - y
    return `<g transform="translate(${x} ${y})">
      <path d="M${-w} ${h}L0 0L${w} ${h}Z" fill="${ink}"/>
      <path d="M${-w * 0.35 + 11} ${h * 0.35}L0 19L${w * 0.35 - 11} ${h * 0.35}L${w * 0.12} ${h * 0.28}L0 ${h * 0.42}L${-w * 0.12} ${h * 0.29}Z" fill="${c.bg}"/>
    </g>`
  }
  return (
    peak(196, 382, 218, c.future) +
    peak(-38, 482, 219, c.done) +
    peak(-263, 597, 148, c.done) +
    `<path d="M-407 ${cable(-407)}L407 ${cable(407)}" stroke="${c.future}" stroke-width="7"/>
    <path d="M-407 ${cable(-407)}L${x} ${cable(x)}" stroke="${c.done}" stroke-width="7"/>
    ${repeat(13, (i) => {
      const p = -336 + i * 56
      return dot(p, cable(p), 10, p <= x ? c.done : c.future)
    })}
    <g transform="translate(${x} ${cable(x)})">
      <path d="M-25 10.75L25 -10.75M0 0V70" stroke="${c.done}" stroke-linecap="round" stroke-width="15"/>
      <rect x="-79" y="53" width="158" height="134" rx="41" fill="${accent}" stroke="${c.bg}" stroke-width="9"/>
      <path d="M-57 127V97Q-57 74 -34 74H34Q57 74 57 97V127Z" fill="${c.bg}"/>
      <path d="M0 68V131" stroke="${accent}" stroke-width="9"/>
      <rect x="-17" y="150" width="34" height="8" rx="4" fill="${c.bg}"/>
    </g>`
  )
}

function library({ month, fraction, color: c, accent }: Position) {
  const widths = [58, 76, 42, 65, 59, 51, 77, 55, 69, 52, 60, 66]
  const heights = [456, 518, 425, 460, 566, 515, 493, 467, 552, 427, 481, 516]
  let edge = -(widths.reduce((a, b) => a + b) + 8 * 11) / 2
  const books = repeat(12, (i) => {
    const w = widths[i],
      h = heights[i]
    const x = edge + w / 2
    edge += w + 8
    const ink = i === month ? accent : i < month ? c.done : c.future
    const mark = 36 + (h - 141) * fraction
    const rule = (y: number, width: number) =>
      `<path d="M${-w / 2} ${y}h${w}" stroke="${c.bg}" stroke-width="${width}"/>`
    return `<g transform="translate(${x} ${697 - h})">
      <rect x="${-w / 2}" width="${w}" height="${h}" rx="6" fill="${ink}"/>
      ${rule(26, 5)}${i % 3 === 0 ? rule(39, 4) : ''}
      ${rule(h - 79, 4)}
      ${label(String(i + 1).padStart(2, '0'), 0, h - 30, 27, c.bg, 1, -1, w - 11)}
      ${i === month ? `<path d="M-12 -3H12V${mark}l-12 -12l-12 12Z" fill="${c.bg}"/>` : ''}
    </g>`
  })
  return books + `<path d="M-427 713H427" stroke="${c.done}" stroke-width="13"/>`
}

function radio({ month, fraction, color: c, accent }: Position) {
  const t = (month + fraction) / 12
  const x = 672 * t - 336
  const stations = repeat(
    13,
    (i) => `<path d="M${i * 56 - 336} 255v33" stroke="${c.done}" stroke-width="6"/>`,
  )
  const holes = repeat(13, (row) =>
    repeat(13, (column) => {
      const r = Math.hypot(row - 6, column - 6)
      return r <= 6.2 ? dot(-157 + column * 24 - 144, 494 + row * 24 - 144, 7.4, c.done) : ''
    }),
  )
  return `<rect x="-414" y="113" width="828" height="590" rx="42" fill="${c.bg}" stroke="${c.done}" stroke-width="14"/>
    <rect x="-373" y="156" width="746" height="143" rx="8" fill="${c.future}" opacity=".31"/>
    ${repeat(12, (i) => label('JFMAMJJASOND'[i], -308 + 56 * i, 218, 33, c.done, 2, 0))}
    ${stations}
    ${repeat(60, (i) => (i % 5 ? `<path d="M${i * 11.2 - 336} 274v14" stroke="${c.done}" stroke-width="3"/>` : ''))}
    <path d="M${x} 149V176M${x} 233V306" stroke="${accent}" stroke-width="10"/>
    ${holes}
    <g transform="translate(196 494)">
      ${repeat(25, (i) => `<path transform="rotate(${-135 + i * 11.25})" d="M0 -149v${i % 2 ? 10 : 17}" stroke="${c.done}" stroke-width="5"/>`)}
      ${dot(0, 0, 119, c.done)}
      <path transform="rotate(${t * 270 - 135})" d="M0 -117v48" stroke="${c.bg}" stroke-width="12"/>
    </g>
    ${dot(196, 642, 16, accent)}${dot(246, 642, 16, c.future)}${dot(146, 642, 16, c.future)}`
}

function arcade({ month, fraction, color: c, accent }: Position) {
  // The sun rises inside the active arch and leaves a lit window behind.
  return repeat(12, (i) => {
    const x = ((i % 4) - 1.5) * 195
    const y = 286 + Math.floor(i / 4) * 235
    const arch = 'M-86 0V-121a86 86 0 0 1 172 0V0Z'
    const ink = i < month ? c.done : c.future
    return `<g transform="translate(${x} ${y})">
      <path d="${arch}" fill="${ink}"/>
      ${i === month ? `<path d="M-86 0V${-22 - 98 * fraction}H86V0Z" fill="${c.done}"/>${dot(0, -52 - 110 * fraction, 38, accent)}` : ''}
    </g>`
  })
}

function candle({ month, fraction, color: c, accent }: Position) {
  const top = 205 + (month + fraction) * 36
  const flame = `<path d="M0 -23C-116 -43 14 -146 -12 -181C10 -152 102 -60 0 -23Z" fill="${accent}"/>
    <path d="M0 -23Q-41 -33 3 -105Q45 -43 0 -23" fill="#ffbd4c"/>`
  return `<g transform="translate(0 ${top})">
    ${flame}
    <path d="M0 14v-39q0 -12 7 -19" stroke="${c.done}" stroke-width="9" fill="none"/>
  </g>
  <rect x="-101" y="${top}" width="202" height="${680 - top}" rx="8" fill="${c.future}"/>
  ${repeat(12 - month, (i) => `<rect x="-101" y="${205 + (month + i + 1) * 36}" width="202" height="6" fill="${c.bg}"/>`)}
  <path transform="translate(0 ${top})" d="M-101 17Q-101 -4 -86 -4Q0 9 86 -4Q101 -5 101 12V65a12 12 0 0 1 -24 0V45a14 14 0 0 0 -28 0V49a11 11 0 0 1 -22 0Q27 26 2 26H-55Q-75 26 -75 40a13 13 0 0 1 -26 0Z" fill="${c.done}"/>
  <path d="M-236 669H236Q220 734 105 734H-105Q-220 734 -236 669Z" fill="${c.done}"/>
  <path d="M-130 748H130" stroke="${c.done}" stroke-width="13"/>
  ${repeat(12, (i) => dot((i - 5.5) * 27, 699, 8, i === month ? accent : i < month ? c.bg : c.future))}`
}

function zipper({ day, total, color: c, accent }: Position) {
  const y = 600 - (484 * day) / total
  const opening = (h: number) => Math.max(0, y - h)
  const side = (s: number) => {
    const x = (h: number) => s * (59 + opening(h) ** 2 * 0.00112)
    const a = Math.max(0, y - 75)
    const rail = `M${x(75)} 75Q${59 * s} ${75 + a / 2} ${59 * s} ${y}V745`
    const teeth = repeat(27, (i) => {
      const h = 94 + 24 * i + (s === 1 ? 10 : 0)
      const slope = (Math.atan(-s * opening(h) * 0.00224) * 180) / Math.PI
      return `<path transform="translate(${x(h)} ${h}) rotate(${-slope})" d="M0 0h${-s * 65}" stroke="${h > y ? c.done : c.future}" stroke-width="14" stroke-linecap="round"/>`
    })
    return `<path d="${rail}" stroke="${c.future}" stroke-width="24" fill="none"/>` + teeth
  }
  return (
    side(-1) +
    side(1) +
    `
    <rect x="-72" y="735" width="144" height="24" rx="5" fill="${c.done}"/>
    <g transform="translate(0 ${y})">
      <path d="M-93 -31Q-110 -75 -61 -75H61Q110 -75 93 -31L68 48Q65 60 50 60H-50Q-65 60 -68 48Z" fill="${c.done}" stroke="${c.bg}" stroke-width="10"/>
      <rect x="-18" y="-54" width="36" height="71" rx="14" fill="${c.bg}"/>
      <g transform="rotate(-46)">
        <path d="M-24 13Q-22 -19 0 -19Q22 -19 24 13L47 142Q51 169 24 169H-24Q-51 169 -47 142Z M-19 136H19V95H-19Z" fill-rule="evenodd" fill="${accent}" stroke="${c.bg}" stroke-width="6"/>
      </g>
    </g>`
  )
}

const favorites = ['Switchback', 'Portico', 'Cassette', 'Matches'].map((name) => {
  const study = [...collection, ...objects].find((item) => item.name === name)
  if (!study) throw new Error('Missing calendar study ' + name)
  return study
})

export const mix: Study[] = [
  { name: 'Vinyl', description: 'The needle moves inward, playing one groove each month.', draw: vinyl },
  {
    name: 'Labyrinth',
    description: 'Follow one side of the spiral each month. December ends at the center.',
    draw: labyrinth,
  },
  {
    name: 'Gondola',
    description: 'The car climbs toward December. Each bead on the cable marks a month boundary.',
    draw: lift,
  },
  {
    name: 'Library',
    description: 'Twelve volumes in a year. The ribbon slips farther down the current spine each day.',
    draw: library,
  },
  {
    name: 'Radio',
    description: 'The dial tunes in one month at a time. The needle moves daily.',
    draw: radio,
  },
  {
    name: 'Arcade',
    description: 'A row of arches for each quarter. The sun rises in this month’s window.',
    draw: arcade,
  },
  {
    name: 'Candle',
    description: 'One stripe melts away each month. The base keeps track of the year.',
    draw: candle,
  },
  {
    name: 'Zipper',
    description: 'The slider pulls the two sides together from January at the bottom to December at the top.',
    draw: zipper,
  },
  ...favorites,
]
