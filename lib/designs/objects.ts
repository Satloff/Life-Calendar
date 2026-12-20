import { birthday } from '../calendar'
import { label } from '../label'
import { dot, repeat, type Position, type Study } from './study'

function switchbackArt({ month, fraction, lengths, color: c, accent }: Position) {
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

// The visible area of the tape (after subtracting the hub) is proportional to its length.
function cassetteArt({ day, total, month, fraction, year, color: c, accent }: Position) {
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

function porticoArt({ month, fraction, color: c, accent }: Position) {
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

function matchesArt({ month, fraction, color: c, accent, date, birth, year }: Position) {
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

function gondolaArt({ month, fraction, color: c, accent }: Position) {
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

export const switchback: Study = {
  name: 'Switchback',
  description: 'Each row is a month. Follow the dot around the bends.',
  draw: switchbackArt,
}
export const cassette: Study = {
  name: 'Cassette',
  description: 'The left reel feeds the right. Each day moves another length of tape.',
  draw: cassetteArt,
}
export const portico: Study = {
  name: 'Portico',
  description: 'January is the outer arch. Each day traces a little more of this month’s arch.',
  draw: porticoArt,
}
export const matches: Study = {
  name: 'Matches',
  description: 'A fresh match lights each month. On your birthday it becomes a candle.',
  draw: matchesArt,
}
export const gondola: Study = {
  name: 'Gondola',
  description: 'The car climbs toward December. Each bead on the cable marks a month boundary.',
  draw: gondolaArt,
}
