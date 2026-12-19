// Standalone 2027 design studies. These are deliberately outside the API layout list.
import { dailyNote } from '../../lib/events'
import { stamp } from '../../lib/icons'
import { dial } from '../../lib/dial'
import { calendarDate, yearProgress } from '../../lib/calendar'
import { lettering } from '../../lib/font'
import { themes, type Theme } from '../../lib/themes'
import { months } from '../../lib/constants'

type Point = [number, number]
type Study = (date: Date, colors: Theme) => string
const tau = Math.PI * 2
const series = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('')
const round = (x: number) => +x.toFixed(2)
const polar = (r: number, a: number): Point => [round(r * Math.sin(a)), round(-r * Math.cos(a))]
const dot = (x: number, y: number, r: number, c: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const path = (d: string, c: string, w = 0) =>
  w ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>` : `<path d="${d}" fill="${c}"/>`
const ring = (r: number, c: string, w = 2) =>
  `<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const line = (a: Point, b: Point, color: string, width: number) => path('M' + a + 'L' + b, color, width)
const group = (x: number, y: number, content: string) => `<g transform="translate(${x} ${y})">${content}</g>`

const orbit: Study = (date, c) => {
  const { year, day, percent, left } = yearProgress(date)
  return (
    dial(year, day - 1, -1, c) +
    lettering(String(year), 0, 393, 48, c.done) +
    lettering(percent + '%', 0, 536, 157, c.done, 'center', 369, 5) +
    lettering(
      left === 0 ? 'YEAR COMPLETE' : left + (left === 1 ? ' DAY LEFT' : ' DAYS LEFT'),
      0,
      621,
      36,
      c.now,
    )
  )
}

const chronograph: Study = (date, c) => {
  const { year, day, percent } = yearProgress(date)
  const m = date.getUTCMonth()
  const angle = (tau * (m + (date.getUTCDate() - 0.5) / calendarDate(year, m + 2, 0).getUTCDate())) / 12
  const track = series(120, (i) => {
    const major = i % 10 === 0,
      tick = (i * tau) / 120
    return line(
      polar(major ? 375 : i % 5 === 0 ? 391 : 410, tick),
      polar(432, tick),
      angle > tick ? c.done : c.future,
      major ? 10 : 4,
    )
  })
  const labels = months
    .map((name, i) => {
      const [x, y] = polar(335, ((i + 0.5) * tau) / 12)
      return lettering(name, x, y + 12, 34, m === i ? c.now : c.done)
    })
    .join('')
  function register(x: number, count: number, value: number, label: string) {
    const marks = series(count, (i) =>
      line(
        polar(96, (i * tau) / count),
        polar(113, (i * tau) / count),
        i < value ? c.done : c.future,
        count === 7 ? 14 : 9,
      ),
    )
    const pointer = polar(87, ((value - 1) * tau) / count)
    return group(
      x,
      18,
      ring(122, c.future) +
        marks +
        line([0, 0], pointer, c.now, 7) +
        dot(0, 0, 12, c.now) +
        lettering(label, x > 0 ? -5 : 5, 176, 33, c.done),
    )
  }
  const hand = path('M-17 -466H17L0 -365Z', c.now)
  return group(
    0,
    488,
    ring(447, c.done, 4) +
      track +
      labels +
      lettering(String(year), 0, -205, 54, c.done) +
      lettering(percent + '%', 0, -148, 35, c.now) +
      register(
        -145,
        calendarDate(year, m + 2, 0).getUTCDate(),
        date.getUTCDate(),
        date.getUTCDate() + ' ' + months[m],
      ) +
      register(
        145,
        7,
        date.getUTCDay() + 1,
        ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][date.getUTCDay()],
      ) +
      lettering('DAY ' + String(day).padStart(3, '0'), 0, 259, 35, c.done) +
      `<g transform="rotate(${(angle * 360) / tau})">${hand}</g>` +
      dot(0, 0, 20, c.done) +
      dot(0, 0, 10, c.now),
  )
}

const bloom: Study = (date, c) => {
  const { day, total, percent } = yearProgress(date)
  const golden = Math.PI * (3 - Math.sqrt(5))
  // Equal area per seed in an annulus. A new floret opens each morning.
  const seeds = series(total, (i) => {
    const r = Math.sqrt(109 ** 2 + ((429 ** 2 - 109 ** 2) * (i + 0.5)) / total)
    const [x, y] = polar(r, i * golden)
    const open = i < day
    return `<ellipse cx="${x}" cy="${y}" rx="${open ? 13 : 6}" ry="${open ? 18 : 10}" transform="rotate(${(i * golden * 360) / tau + 31} ${x} ${y})" fill="${open ? c.done : c.future}"/>`
  })
  const r = Math.sqrt(109 ** 2 + ((429 ** 2 - 109 ** 2) * (day - 0.5)) / total)
  const [x, y] = polar(r, (day - 1) * golden)
  return group(
    0,
    488,
    seeds +
      dot(x, y, 26, c.bg) +
      dot(x, y, 21, c.now) +
      dot(x, y, 7, c.bg) +
      lettering(percent + '%', 0, 21, 67, c.now, 'center', 174, 2),
  )
}

const tide: Study = (date, c) => {
  const { day, total, percent } = yearProgress(date)
  const level = round(400 - (800 * day) / total)
  const phase = (day * tau) / 28
  const waves = series(42, (i) => {
    const y = level + 12 + i * 22
    const d = series(101, (j) => {
      const x = j * 9 - 450
      const dy = Math.sin(x / 55 + phase + i * 0.17) * 10 + Math.cos(x / 30 - i * 0.28) * 5
      return (j ? 'L' : 'M') + x + ',' + round(y + dy)
    })
    return path(d, c.done, i === 0 ? 7 : 10)
  })
  const birds = series(3, (i) =>
    group(
      -190 + i * 55,
      -146 - 42 * (i % 2) + i * 15,
      path('M-27 -11Q-9 -10 0 4Q8 -11 27 -10Q5 -3 0 14Q-7 -2 -27 -11', c.done),
    ),
  )
  const scale = series(21, (i) =>
    line([403, i * 40 - 400], [i % 5 ? 417 : 433, i * 40 - 400], c.done, i % 5 ? 2 : 5),
  )
  const sky = dot(117, -205, 94, c.now) + birds
  return group(
    -20,
    480,
    `<defs><clipPath id="sea"><circle r="400"/></clipPath></defs>
    <g clip-path="url(#sea)">${sky}<rect x="-405" y="${level}" width="810" height="810" fill="${c.bg}"/>${waves}</g>` +
      ring(401, c.done, 4) +
      scale +
      path(`M398 ${level}l49 -17v34Z`, c.now) +
      lettering(percent + '%', 17, 480, 55, c.done),
  )
}

const summit: Study = (date, c) => {
  const { day, total, percent } = yearProgress(date)
  // Switchbacks are traversed by path length, so the marker always advances.
  const route: Point[] = [
    [-338, 851],
    [-181, 782],
    [-243, 736],
    [-41, 676],
    [-120, 628],
    [123, 557],
    [42, 508],
    [151, 448],
    [55, 399],
    [100, 344],
    [32, 300],
    [78, 208],
  ]
  const lengths = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], y - route[i][1]))
  const distance = lengths.reduce((s, v) => s + v, 0)
  const at = (f: number): Point => {
    let remaining = f * distance
    for (const [i, len] of lengths.entries()) {
      if (remaining <= len) {
        const [x, y] = route[i],
          [u, v] = route[i + 1]
        return [round(x + ((u - x) * remaining) / len), round(y + ((v - y) * remaining) / len)]
      }
      remaining -= len
    }
    return route[route.length - 1]
  }
  const [x, y] = at(day / total)
  const mountain =
    'M-448 685L-313 471L-269 499L-198 392L-164 400L-83 278L-48 322L78 208L111 268L147 291L212 412L241 393L279 490L305 480L447 673V880H-448Z'
  const crags =
    'M-448 685L-313 471L-330 556L-302 537L-349 661L-198 392L-209 477L-165 427L-199 528L-83 278L-92 398L-69 367L-85 467L78 208L-22 470L-8 455L-87 582L-40 541L-142 736L-310 877H-448Z'
  const shadow =
    'M78 208L111 268L147 291L212 412L241 393L279 490L305 480L447 673V880H332L231 699L339 793L178 495L238 572L132 352L163 465Z'
  const snow =
    'M-203 496L-83 278L-48 322L78 208L147 371L106 330L112 396L60 325L20 401L24 362L-48 459L-41 401L-78 418L-69 368L-111 423L-109 398Z'
  const contour = series(23, (i) => {
    const h = 532 + 17 * i
    return path(`M-458 ${h + 62} Q-340 ${h - 104} -104 ${h - 28}T475 ${h - 87}`, c.bg, 3)
  })
  const track = 'M' + route.join('L')
  const camps = series(11, (i) => {
    const [a, b] = at((i + 1) / 12)
    return dot(a, b, 9, c.bg) + dot(a, b, 5, c.done)
  })
  return (
    dot(-221, 235, 83, c.now) +
    path(mountain, c.future) +
    path(crags, c.done) +
    path(shadow, c.done) +
    path(snow, c.bg) +
    path(mountain, c.done, 4) +
    `<clipPath id="slope"><path d="${mountain}"/></clipPath><g clip-path="url(#slope)" opacity=".5">${contour}</g>` +
    line([78, 208], [78, 119], c.done, 6) +
    path('M81 119l89 22 -89 26Z', c.now) +
    `<g stroke-linejoin="round">${path(track, c.bg, 17)}<path d="${track}" fill="none" stroke="${c.done}" stroke-width="5" stroke-dasharray="10 8"/>
    <path d="${track}" fill="none" stroke="${c.now}" stroke-width="10" stroke-dasharray="${(distance * day) / total} ${distance}"/></g>` +
    camps +
    dot(x, y, 28, c.bg) +
    dot(x, y, 22, c.now) +
    dot(x, y, 8, c.bg) +
    lettering(percent + '%', 0, 962, 58, c.done)
  )
}

const glass: Study = (date, c) => {
  const { day, total } = yearProgress(date)
  // Rows of 1..27 sites fit 378 grains. Empty the top by row and fill the
  // bottom from the center outward, leaving a small mound under the neck.
  const cells: Point[] = []
  for (let row = 0; row < 27; row++)
    for (let j = 0; j <= row; j++) cells.push([(j - row / 2) * 20, 28 + row * 14])
  const pile = [...cells].sort(([x, y], [xx, yy]) => yy - y + (Math.abs(x) - Math.abs(xx)) * 0.45)
  const walls = path(
    'M-324 -407Q-324 -347 -255 -266L-27 -23Q-8 0 -27 23L-255 266Q-324 347 -324 407',
    c.done,
    7,
  )
  const shape =
    walls + `<g transform="scale(-1 1)">${walls}</g>` + path('M-365 -423h730M-365 423h730', c.done, 20)
  const grains =
    series(total - day, (i) => dot(cells[i][0], -cells[i][1], 7, c.future)) +
    series(day - 1, (i) => dot(pile[i][0], pile[i][1], 7, c.done))
  return group(
    0,
    488,
    shape +
      grains +
      dot(0, 0, 11, c.now) +
      lettering(String(total - day), -289, 1, 52, c.done) +
      lettering(String(day), 289, 1, 52, c.done) +
      lettering('LEFT', -289, 46, 28, c.now) +
      lettering('PASSED', 289, 46, 28, c.now),
  )
}

export const studies: [string, string, Study][] = [
  ['Orbit', 'A tick for every day. The long hand marks today.', orbit],
  [
    'Chronograph',
    'The rim tracks the year. The smaller hands show the day of the month and weekday.',
    chronograph,
  ],
  ['Summit', 'Follow the red route from base camp to the summit on December 31.', summit],
  ['Tide', 'The waterline climbs with the year. The red marker shows its exact height.', tide],
  ['Bloom', 'One seed opens each morning. The newest one glows red.', bloom],
  ['Hourglass', 'One grain per day. Today hangs in the neck between days left and days lived.', glass],
]

export function illustration(index: number, date: Date, c: Theme = themes.paper) {
  const { day } = yearProgress(date)
  const note = dailyNote(date, null)
  const icon = note.icon ?? (['mountain', 'moon', 'leaf', 'sun', 'flower', 'star', 'tree'] as const)[day % 7]
  const header =
    months[date.getUTCMonth()] +
    ' ' +
    date.getUTCDate() +
    (note.anniversaryYear ? ', ' + note.anniversaryYear : '  /  DAY ' + day)
  const lines = [note.text]
  if (note.text.length > 29) {
    const middle = note.text.length / 2
    const cut = Array.from(note.text.matchAll(/ /g), (m) => m.index).sort(
      (a, b) => Math.abs(a - middle) - Math.abs(b - middle),
    )[0]
    if (cut) lines.splice(0, 1, note.text.slice(0, cut), note.text.slice(cut + 1))
  }
  const baseline = lines.length === 1 ? 1104 : 1085
  return (
    studies[index][2](date, c) +
    path('M-381 1020H381', c.future, 2) +
    stamp(icon, -381, 1058, 116, c) +
    lettering(header, -227, baseline, 31, c.now, 'left') +
    lines.map((s, i) => lettering(s, -227, baseline + 52 + 43 * i, 36, c.done, 'left', 604)).join('')
  )
}
