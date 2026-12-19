import { ordinal, yearProgress } from '../../lib/calendar'
import { dailyNote, holiday, type Icon } from '../../lib/events'
import { stamp } from '../../lib/icons'
import { months } from '../../lib/constants'

// A tiny 5 × 7 display face. Each pair of hex digits encodes one row.
const glyphs: Record<string, string> = {
  A: '0e11111f111111',
  B: '1e11111e11111e',
  C: '0f10101010100f',
  D: '1e11111111111e',
  E: '1f10101e10101f',
  F: '1f10101e101010',
  G: '0f10101711110f',
  H: '1111111f111111',
  I: '0e04040404040e',
  J: '0702020202120c',
  K: '11121418141211',
  L: '1010101010101f',
  M: '111b1515111111',
  N: '11191513111111',
  O: '0e11111111110e',
  P: '1e11111e101010',
  Q: '0e11111115120d',
  R: '1e11111e141211',
  S: '0f10100e01011e',
  T: '1f040404040404',
  U: '1111111111110e',
  V: '11111111110a04',
  W: '1111111515150a',
  X: '11110a040a1111',
  Y: '11110a04040404',
  Z: '1f01020408101f',
  0: '0e11131519110e',
  1: '040c040404040e',
  2: '0e11010204081f',
  3: '1e01010e01011e',
  4: '02060a121f0202',
  5: '1f10101e01011e',
  6: '0e10101e11110e',
  7: '1f010204080808',
  8: '0e11110e11110e',
  9: '0e11110f01010e',
  '!': '04040404040004',
  "'": '04040800000000',
  '.': '00000000000c0c',
  ',': '00000000040408',
  '%': '18190204081303',
  '&': '0c12140815120d',
  '-': '0000001f000000',
  ' ': '00000000000000',
}
const white = '#e8f0dc'
const key = '#ffbd66'
export function pixels(text: string, y: number, size: number, fill = white, max = 206) {
  let d = ''
  const chars = Array.from(text.toUpperCase())
  chars.forEach((ch, i) => {
    const code = glyphs[ch]
    if (!code) throw new Error('Unknown CRT character ' + ch)
    for (let row = 0; row < 7; row++) {
      const bits = parseInt(code.slice(2 * row, 2 * row + 2), 16)
      for (let col = 0; col < 5; col++)
        if (bits & (16 >> col)) d += 'M' + (6 * i + col) + ' ' + row + 'h1v1h-1z'
    }
  })
  const w = chars.length * 6 - 1
  const scale = Math.min(size, max / w)
  return `<path transform="translate(${(-w * scale) / 2} ${y - scale * 3.5}) scale(${scale})" fill="${fill}" d="${d}"/>`
}

type Message = { lines: string[]; icon: Icon }
export function screenEvent(date: Date, birth: Date | null): Message | null {
  const note = dailyNote(date, birth)
  const occasion = note.celebration
  const message = (icon: Icon, ...lines: string[]) => ({ icon, lines })
  switch (occasion?.kind) {
    case 'birthday':
      return occasion.age
        ? message('cake', 'Happy ' + ordinal(occasion.age), 'Birthday!')
        : message('heart', 'Hello', 'world!')
    case 'valentine':
      return message('heart', 'Happy', "Valentine's!")
    case 'christmas':
      return message('tree', 'Merry', 'Christmas!')
    case 'lights':
      return message('tree', 'Christmas', '& Hanukkah')
    case 'hanukkah':
      return message('candle', 'Happy', 'Hanukkah!')
    case 'pumpkin':
      return message('ghost', 'Happy', 'Halloween!')
    case 'thanksgiving':
      return message('leaf', 'Happy', 'Thanksgiving')
    case 'fireworks':
      return message('star', 'Rebooting', String(date.getUTCFullYear() + 1))
    case 'sunrise':
      return message('sun', 'Hello, ' + date.getUTCFullYear() + '!')
    case 'rocket':
      return message('rocket', note.text.split(' ')[0] + ' days', 'on Earth!')
    case 'halfway':
      return message('sun', 'Halfway!')
    case 'disguise':
      return message('duck', 'April', 'Fools!')
    case 'iceCream':
      return message('snow', 'Ice cream', 'day!')
    case 'donut':
      return message('sun', 'Donut day!')
    case 'mountain':
      return message('mountain', 'Mountain', 'day')
    case 'pi':
      return message('pi', 'Happy Pi Day')
    case 'frog':
      return message('egg', 'Leap day!')
    case 'egg':
      return message('egg', 'Happy Easter')
    case 'lantern':
      return message('moon', 'Lunar', 'New Year')
  }
  // Use the calendar's holiday rules, keeping long almanac entries off the CRT.
  if (!holiday(date, date.getUTCMonth() + 1 + '-' + date.getUTCDate())) return null
  const compact: Record<string, string> = {
    'Martin Luther King Jr. Day': 'MLK Day',
    'Groundhog Day. Groundhog Day.': 'Groundhog Day',
    'Pi Approximation Day': 'Almost Pi!',

    "International Women's Day": "Women's Day",
    "Happy St. Patrick's Day": "St. Patrick's Day",
    'May the fourth be with you': 'May the fourth',
    'Talk Like a Pirate Day. Arrr!': 'Ahoy!',
  }
  const title = note.title ?? note.text
  const words = (compact[title] ?? title).split(' ')
  const lines: string[] = []
  for (const word of words) {
    const last = lines.length - 1
    if (last >= 0 && (lines.length === 2 || lines[last].length + word.length < 12)) lines[last] += ' ' + word
    else lines.push(word)
  }
  return message(note.icon ?? 'star', ...lines)
}

function face(day: number, wear: number) {
  const left = wear > 0.65 ? 'M-58 53h8v8h8v-8h8v8h-8v8h8v8h-8v-8h-8v8h-8v-8h8v-8h-8Z' : 'M-51 51h13v25h-13Z'
  const right = day % 11 === 0 ? 'M31 62h25v9H31Z' : 'M36 51h13v25H36Z'
  const mouth =
    wear > 0.87
      ? 'M-36 115v-9h9v-9h54v9h9v9h-9v-9h-54v9Z'
      : wear > 0.46
        ? 'M-34 105h23v-7h21v7h24v8H10v-8h-21v8h-23Z'
        : 'M-43 94h9v10h12v7h44v-7h12V94h9v10h-9v8H22v7h-44v-7h-12v-8h-9Z'
  return `<path fill="${white}" d="${left}${right}${mouth}"/>`
}

function spark(x: number, y: number, s: number, color: string) {
  return `<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="M-1 -3H1V-1H3V1H1V3H-1V1H-3V-1H-1Z"/>`
}
function greeting({ icon, lines }: Message) {
  const size = lines.length === 1 ? 73 : 60
  const y = lines.length === 1 ? 84 : 76
  const art = stamp(icon, -size / 2, y - size / 2, size, {
    done: icon === 'heart' ? '#ff8782' : white,
    now: icon === 'heart' ? white : key,
  })
  const sparkles =
    icon === 'cake' || icon === 'star' || icon === 'tree' || icon === 'heart'
      ? spark(-63, 69, 3, key) + spark(52, 54, 2, white) + spark(68, 89, 3, key) + spark(-44, 49, 1.6, white)
      : ''
  return (
    art +
    sparkles +
    lines.map((line, i) => pixels(line, lines.length === 1 ? 149 : 128 + i * 31, 3.6)).join('')
  )
}

export function screen(date: Date, birth: Date | null, wear: number) {
  const { year, day, total } = yearProgress(date)
  const event = screenEvent(date, birth)
  const normal = face(day, wear) + pixels(months[date.getUTCMonth()] + ' ' + date.getUTCDate(), 154, 3.6)
  // The phosphor bar advances one calendar day at a time, including leap day.
  const filled = (172 * day) / total
  return `<g aria-label="${event ? event.lines.join(' ').replaceAll('&', '&amp;') : months[date.getUTCMonth()] + ' ' + date.getUTCDate()}, ${day} of ${total} days in ${year}">
    ${event ? greeting(event) : normal}
    <rect x="-91" y="184" width="182" height="17" rx="2" stroke="${white}" stroke-width="2" fill="none"/>
    <rect x="-86" y="189" width="${filled}" height="7" fill="${white}"/>
  </g>`
}
