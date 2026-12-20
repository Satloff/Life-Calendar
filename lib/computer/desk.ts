import { birthday, calendarDate, daysBetween, yearProgress } from '../calendar'
import { repeat } from '../repeat'

// All objects live in the same 300-unit front elevation as the case. The
// #patina reference reuses its embedded grain so the props print at any size.
const materials = `<defs>
  <linearGradient id="glaze">
    <stop stop-color="#b9af95"/><stop offset=".07" stop-color="#e0d9c1"/><stop offset=".19" stop-color="#fff8e4"/>
    <stop offset=".43" stop-color="#f1e9d3"/><stop offset=".7" stop-color="#d7ceba"/><stop offset=".92" stop-color="#988e7b"/><stop offset="1" stop-color="#b9b09d"/>
  </linearGradient>
  <linearGradient id="handle" x2=".23" y2="1">
    <stop stop-color="#fff9e7"/><stop offset=".25" stop-color="#e1d9c5"/><stop offset=".76" stop-color="#aca592"/><stop offset="1" stop-color="#736959"/>
  </linearGradient>
  <linearGradient id="bowl" x2=".1" y2="1">
    <stop stop-color="#605445"/><stop offset=".64" stop-color="#b9ac8f"/><stop offset="1" stop-color="#f9edd5"/>
  </linearGradient>
  <radialGradient id="brew" cx=".46" cy=".3" r=".6">
    <stop stop-color="#89400d"/><stop offset=".82" stop-color="#b35913"/><stop offset=".94" stop-color="#df8c2a"/><stop offset="1" stop-color="#f6bd5a"/>
  </radialGradient>
  <linearGradient id="curl" x1=".16" x2=".29" y2="1">
    <stop stop-color="#5d481e" stop-opacity=".09"/><stop offset=".24" stop-color="#987322" stop-opacity="0"/>
    <stop offset=".72" stop-color="#fffde9" stop-opacity=".22"/><stop offset=".92" stop-color="#fffde9" stop-opacity=".51"/><stop offset="1" stop-color="#9c7925" stop-opacity=".09"/>
  </linearGradient>
  <linearGradient id="metal" x2="0" y2="1">
    <stop stop-color="#635b51"/><stop offset=".23" stop-color="#f2eddb"/><stop offset=".44" stop-color="#a9aba3"/><stop offset=".78" stop-color="#544f45"/><stop offset="1" stop-color="#d8c9b6"/>
  </linearGradient>
</defs>`

// A few pen strokes instead of a handwriting font. Each drawing fits a 76 × 76 sheet.
const ink = {
  boat: 'M10 51L63 48 54 59 20 60ZM36 13L35 44 15 45ZM42 23L42 43 60 42ZM11 65q5 -3 10 0t10 0t10 0t10 0t10 0M37 13l9 2 -9 3',
  call: 'M26 21C20 11 9 32 18 32Q22 32 24 29M36 26C34 21 26 27 27 31Q30 35 36 24L36 31Q41 35 45 17Q43 21 41 30Q45 36 52 15Q45 36 54 30 M13 55L16 39L20 51L28 38L26 54M34 45C26 55 37 58 39 48Q39 43 34 45M42 53L45 43L45 50Q53 36 51 51Q60 36 58 50L60 51M16 60Q26 57 49 58',
  backup:
    'M10 35l4 -18M12 20C28 11 24 23 14 26C27 24 21 34 11 34M23 34L32 16 34 33M26 27l9 -1M50 20C48 12 38 20 38 29Q40 37 49 29M54 33l3 -18M65 16L55 25 63 32M20 40Q12 68 30 55L35 40M38 57L42 39C58 35 52 48 41 48M60 38l-4 12M54 55l-.5 1M14 63l40 -3',
  smile:
    'M42 14C8 10 4 63 35 62C69 60 71 16 39 15M29 29l-1 6m18 -7l-1 6M20 44Q34 66 53 41M18 46l4 -4m28 -2l5 3',
  peaks:
    'M9 51L28 22 39 40 49 26 66 49M20 34l6 -1 3 4 4 -6M36 44l4 -6M43 36l7 -1 4 1M8 56Q33 51 61 56M42 20C48 20 49 12 43 11C36 10 36 19 42 20',
  cat: 'M17 36L15 17 29 27Q36 24 46 27L59 15 57 35C70 61 9 65 17 36M28 37l0 3m17 -4l0 3M34 43l5 0 -3 2 -2 -2M36 45q-2 6 -6 3m6 -3q1 6 6 2M10 41l12 3m-12 5l12 -1M51 43l14 -4M51 47l14 2',
  heart: 'M36 59C31 51 4 33 18 20Q29 10 37 29C55 1 76 27 36 59ZM23 21q-5 4 -4 10M56 12l3 -5M61 16l6 -2',
  star: 'M38 10L43 30 66 28 48 41 55 60 36 48 17 62 24 41 9 30 30 30Z M54 20l6 -8M61 23l7 -3M13 47l-5 4',
  ghost:
    'M16 56Q14 16 34 16C56 13 56 39 59 53L48 48 43 57 35 49 26 57 23 49ZM28 29l-1 6m16 -8l-1 6M34 39Q40 37 37 44Q31 47 34 39',
}
type Drawing = keyof typeof ink
const notes: Drawing[] = [
  'peaks',
  'heart',
  'backup',
  'cat',
  'call',
  'smile',
  'boat',
  'peaks',
  'backup',
  'ghost',
  'cat',
  'star',
]

// Joined pen strokes drawn directly on a 100 × 96 sheet, including the
// descender loops. No platform handwriting fonts are needed at export.
const lettering = {
  love: `<path d="M13 21Q23 13 38 14M28 17L18 41M9 44Q18 40 30 40
  M35 37C45 33 60 7 51 11C44 13 32 48 46 38L51 32
  C48 40 52 43 57 39C63 34 62 26 57 27C53 27 49 33 52 34C60 37 67 27 67 27
  Q63 44 68 38C77 29 74 21 72 28C71 34 78 32 82 29
  C91 20 76 24 77 35Q79 42 92 31
  M22 56C14 76 27 69 34 54C33 60 23 90 15 84C8 78 35 69 41 58
  C35 69 45 71 49 61C54 49 44 51 41 57Q40 63 54 56
  M57 53C48 74 61 67 67 52Q59 74 72 61"/>
  <path d="M41 76Q59 70 73 70" stroke-width="1.8"/>
  <path d="M81 61C65 51 75 41 82 51C93 35 98 50 81 61Z" stroke="#bd3832" fill="#c74939" stroke-width="1.6"/>`,
  great: `<path d="M15 13C11 26 21 27 28 9C25 25 16 41 10 35Q6 31 22 26L33 18
  C26 27 37 29 40 19C42 11 31 15 34 20Q37 24 45 18
  M47 15C40 33 53 23 56 14Q51 33 64 14M61 10l3 -5M63 18L62 24Q68 9 73 15
  M74 20C87 13 79 9 75 16Q69 31 89 18
  M26 43C24 36 9 56 19 54Q27 51 33 31Q20 62 35 46
  C30 57 43 54 44 44Q42 37 36 43C34 48 40 50 49 44
  M51 42Q43 61 59 41M53 36l1 -1
  M58 43L56 52Q70 31 66 45Q62 56 75 43
  C65 56 80 52 84 40Q81 37 75 43M84 40C80 51 74 64 68 59Q66 57 81 51L89 46
  M24 70C19 63 7 83 17 81Q23 77 27 68C23 83 17 95 11 91Q6 87 26 80L34 70
  M33 70l-3 10Q38 64 43 71M44 76C57 68 49 65 44 72Q39 88 60 70
  C55 69 50 84 59 78L66 68Q60 86 75 70
  M80 62Q66 86 81 74M70 69l15 -3M92 56l-6 14M84 76l-.4 1"/>`,
}
export const stationery = {
  rotate: 'Changing messages',
  love: 'I love you',
  great: 'You’re doing great!',
  doodles: 'Monthly doodles',
  off: 'No note',
}
export type Stationery = keyof typeof stationery

// Neighboring dates draw from different pools. A continuous day index keeps
// that true across New Year, even when the previous year had a leap day.
const epoch = calendarDate(1, 1, 1)
const doodles: Drawing[][] = [
  ['cat', 'boat', 'smile', 'ghost', 'heart'],
  ['peaks', 'call', 'backup', 'star'],
]

// A date always gives the same result, even when previewed out of order.
function shuffle(seed: number) {
  const x = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b)
  return (x ^ (x >>> 16)) >>> 0
}

export function changingNote(date: Date, birth: Date | null): Drawing | keyof typeof lettering {
  const year = date.getUTCFullYear()
  const day = daysBetween(epoch, date)
  const side = day % 2
  const valentine = date.getUTCMonth() === 1 && date.getUTCDate() === 14
  const isBirthday = (d: Date) => birthday(birth, d.getUTCFullYear())?.getTime() === d.getTime()
  if (isBirthday(date)) return 'love'
  const neighbor = (offset: number) => calendarDate(year, date.getUTCMonth() + 1, date.getUTCDate() + offset)
  const nextToBirthday = birth && (isBirthday(neighbor(-1)) || isBirthday(neighbor(1)))
  if (valentine) return nextToBirthday ? 'heart' : 'love'

  // Mix in one drawing per three days. An extra drawing protects a greeting
  // when an adjacent day would otherwise repeat “I love you”.
  const nearValentine = date.getUTCMonth() === 1 && Math.abs(date.getUTCDate() - 14) === 1
  const message = side === 0 ? 'love' : 'great'
  const wouldRepeat = message === 'love' && (nearValentine || nextToBirthday)
  const doodleDay = shuffle(Math.floor(day / 3)) % 3 === day % 3
  if (!doodleDay && !wouldRepeat) return message
  const pool = doodles[side]
  const options = nearValentine ? pool.filter((item) => item !== 'heart') : pool
  return options[shuffle(day) % options.length]
}

function sticky(date: Date, birth: Date | null, choice: Stationery, weathered: boolean) {
  if (choice === 'off') return ''
  const drawing =
    choice === 'rotate'
      ? changingNote(date, birth)
      : choice === 'doodles'
        ? notes[date.getUTCMonth()]
        : choice
  const isText = drawing === 'love' || drawing === 'great'
  const message = isText ? drawing : 'doodles'
  const base = drawing === 'heart' ? '#ffa394' : drawing === 'cat' ? '#a9dcca' : '#f9e578'
  const shape = 'M0 0H100L99 72Q98 86 80 91Q45 97 -2 94Q1 51 0 0Z'
  const tilt = message === 'great' ? 4.5 : -5.5
  const text = !isText
    ? `<path transform="translate(1 -1) scale(1.29)" d="${ink[drawing]}"/>`
    : lettering[drawing]
  return `<g data-note="${drawing}" aria-label="${stationery[message]}" transform="translate(-54 280) rotate(${tilt}) scale(.96) translate(-50 -48)">
    <path d="M1 1H101L106 94L85 102L0 99Z" fill="#2c2113" opacity=".14"/>
    <path d="M1 1H101L102 89L85 97L0 98Z" fill="#2c2113" opacity=".25"/>
    <path d="${shape}" fill="${base}"/>
    <path d="${shape}" fill="url(#curl)"/>
    ${
      weathered
        ? `<clipPath id="paper"><path d="${shape}"/></clipPath>
    <g clip-path="url(#paper)"><use xlink:href="#patina" x="62" y="-392" opacity=".08"/></g>`
        : ''
    }
    <path d="M0 .6H99" stroke="#fffbca" stroke-opacity=".7"/>
    <path d="M80 91Q91 86 90 79Q96 78 99 72Q97 85 80 91" fill="#fff6c2"/>
    <g fill="none" stroke="#243353" stroke-linecap="round" stroke-linejoin="round" stroke-width="${message === 'great' ? 2.65 : 3.1}" transform="rotate(-3 50 48)">${text}</g>
  </g>`
}
function pencil(t: number) {
  const length = 162 - Math.floor(t * 11) * 8
  return `<g data-desk="pencil" transform="translate(-75 ${410 + t ** 4 * 53}) rotate(${-4 + t * 7})">
    <ellipse cx="${length / 2}" cy="8" rx="${length * 0.76}" ry="7" fill="url(#contact)"/>
    <path fill="#c28846" d="M-24 0L2 -6V6Z"/>
    <path fill="#f1ca93" d="M-24 0L2 -6V1Z"/>
    <path fill="#242527" d="M-24 0L-16 -2V2Z"/>
    <path fill="#b05911" d="M0 -6H${length}V6H1L-2 3L1 0L-2 -3Z"/>
    <path fill="#ec9214" d="M-2 -3H${length}V2H-2L1 0Z"/>
    <path fill="#ffd255" d="M0 -6H${length}V-3H-2Z"/>
    <g transform="translate(${length} 0)">
      <rect x="11" y="-6" width="${16 - 7 * t}" height="12" rx="3" fill="#bd6255"/>
      <path d="M12 -4h${12 - 7 * t}" stroke="#f59a85" stroke-width="2"/>
      <rect x="-3" y="-6.5" width="17" height="13" rx="1" fill="url(#metal)"/>
      <path d="M0 -6V6M2 -6V6M9 -6V6M11 -6V6" stroke="#40392b" opacity=".62"/>
    </g>
  </g>`
}

const colors = ['#739344', '#efb532', '#df6f2c', '#b6342f', '#795274', '#3986a4']
const handle = 'M-38 18C-84 -1 -78 65 -37 65'
const ceramic = 'M-46 0Q-45 48 -41 78C-39 96 37 96 41 78Q45 42 46 0Z'
function cupcake() {
  return `<g data-desk="cupcake" transform="translate(-178 407)">
    <defs>
      <linearGradient id="liner">
        <stop stop-color="#773e22"/><stop offset=".2" stop-color="#d88b4b"/>
        <stop offset=".58" stop-color="#b76332"/><stop offset="1" stop-color="#502813"/>
      </linearGradient>
      <linearGradient id="icing" x2=".2" y2="1">
        <stop stop-color="#fff3de"/><stop offset=".32" stop-color="#ffd8bf"/>
        <stop offset=".7" stop-color="#ec9e88"/><stop offset="1" stop-color="#aa6255"/>
      </linearGradient>
    </defs>
    <ellipse cx="6" cy="-1" rx="57" ry="11" fill="url(#contact)"/>
    <path d="M-42 -45L-32 -6Q-30 6 30 -4L41 -45Z" fill="url(#liner)"/>
    ${repeat(17, (i) => `<path d="M${(i - 8) * 5} -44L${(i - 8) * 3.9} ${-2 - (8 - i) ** 2 * 0.07}l2 -1Z" fill="#562610" opacity=".7"/>`)}
    <path d="M-43 -47Q-41 -64 -8 -64Q40 -64 42 -48Q39 -37 2 -39Q-42 -39 -43 -47" fill="#713619"/>
    <g fill="url(#icing)">
      <path d="M-40 -53Q-47 -62 -30 -68L22 -70Q52 -60 38 -50C31 -44 -32 -41 -40 -53"/>
      <path d="M-32 -65C-39 -78 -17 -76 -10 -86Q37 -88 33 -70C27 -56 -22 -57 -32 -65"/>
      <path d="M-21 -78Q-19 -84 -6 -88L2 -96C4 -87 27 -86 22 -78Q0 -70 -21 -78"/>
    </g>
    <path d="M-36 -57Q-26 -53 -11 -55M-24 -69q6 2 18 0" fill="none" stroke="#fff8eb" stroke-linecap="round" stroke-width="3" opacity=".73"/>
    ${repeat(15, (i) => `<path d="M${((i * 13) % 53) - 26} ${-52 - ((i * 7) % 21)}l${i % 2 ? -3 : 3} -3" stroke="${colors[i % 6]}" stroke-width="2.5" stroke-linecap="round"/>`)}
    <rect x="-5" y="-119" width="10" height="39" rx="2" fill="#fff1d8"/>
    <path d="M-5 -108l10 -6m-10 17l10 -6m-10 17l10 -6" stroke="#da4925" stroke-width="5"/>
    <path d="M0 -119l-1 -7" stroke="#48291a" stroke-width="2"/>
    <path d="M-1 -123C-16 -126 -1 -142 -3 -152Q13 -128 -1 -123" fill="#ff7416"/>
    <path d="M-1 -124Q-7 -126 1 -139Q7 -126 -1 -124" fill="#ffe67c"/>
  </g>`
}

function peppermint() {
  const hook = 'M-10 5L-26 -37C-32 -55 -52 -43 -47 -32'
  return `<g data-desk="peppermint" fill="none" stroke-linecap="round">
    <path d="${hook}" stroke="#462822" stroke-opacity=".65" stroke-width="10"/>
    <path d="${hook}" stroke="#f7ebd7" stroke-width="9"/>
    <path d="${hook}" stroke="#ba2b23" stroke-width="9" stroke-linecap="butt" stroke-dasharray="5 5"/>
    <path d="${hook}" stroke="white" stroke-opacity=".56" stroke-width="1.6" transform="translate(-2 -1)"/>
  </g>`
}

// The string comes out of the tea, bends over the near lip and falls against the glaze.
const string = 'M9 5Q19 0 26 6C30 10 24 25 26 43'
const tag = 'M-5 0H5L10 5V24H-10V5Z'
const teaBag = `<g aria-label="Tea bag">
  <path d="${string}" transform="translate(1 1)" stroke="#452913" stroke-width="2.8" opacity=".52" fill="none"/>
  <path d="${string}" stroke="#fff3cb" stroke-width="1.85" fill="none"/>
  <g transform="translate(26 42) rotate(9)">
    <path d="${tag}" transform="translate(2 2)" fill="#321e0c" opacity=".36"/>
    <path d="${tag}" fill="#f5e8b9" stroke="#705433" stroke-width=".75"/>
    <path d="M-8 6H8V22H-8Z" fill="#256044"/>
    <path d="M-4 18Q-6 11 5 9Q6 19 -4 18M-5 19L2 12" stroke="#f7ebb7" fill="#e5dc91" stroke-width="1.1"/>
    <path d="M-2 2H2" stroke="#77634a" stroke-width="1.4"/>
  </g>
</g>`

function mug(t: number, weekday: number, winter: boolean) {
  const tea = [8, 2, 3, 4, 5, 6, 8][weekday]
  return `<g data-desk="tea" transform="translate(${-169 - 15 * t} 322)">
    <ellipse cx="9" cy="86" rx="70" ry="14" fill="url(#contact)"/>
    <ellipse cy="85" rx="42" ry="8" fill="#1b2120" opacity=".38"/>
    <g fill="none" stroke-linecap="round">
      <path d="${handle}" stroke="#706555" stroke-width="15"/>
      <path d="${handle}" stroke="url(#handle)" stroke-width="13"/>
      <path d="M-45 16C-76 7 -76 46 -50 59" stroke="#fff7df" stroke-width="2" opacity=".67"/>
    </g>
    <clipPath id="cup"><path d="${ceramic}"/></clipPath>
    <g clip-path="url(#cup)">
      <path d="${ceramic}" fill="url(#glaze)"/>
      ${colors.map((color, i) => `<path d="M-48 ${21 + 4.2 * i}Q0 ${42 + 4.2 * i} 48 ${21 + 4.2 * i}" stroke="${color}" stroke-width="4.5" fill="none"/>`).join('')}
      <path d="M17 2L51 0 47 91H9Z" fill="url(#mugShade)"/>
      <path d="M-37 9L-33 74 -29 79 -31 10Z" fill="#fff" opacity=".32"/>
      <path d="M-40 77Q-3 95 42 76" stroke="#62462d" opacity=".45" stroke-width="1.2" fill="none"/>
      <use xlink:href="#patina" y="-403" opacity="${0.04 + t * 0.12}"/>
    </g>
    <linearGradient id="mugShade"><stop stop-color="#251a10" stop-opacity="0"/><stop offset="1" stop-color="#261708" stop-opacity=".36"/></linearGradient>
    <ellipse rx="46" ry="11.5" fill="#fff6dc"/>
    <ellipse rx="42.5" ry="9.1" fill="url(#bowl)"/>
    <clipPath id="lip"><ellipse rx="42.5" ry="9.1"/></clipPath>
    <g clip-path="url(#lip)">
      <ellipse cy="${tea}" rx="41.7" ry="8.6" fill="url(#brew)"/>
      <path d="M-31 ${tea - 3}q6 -3 13 -3m2 0l4 -.3" fill="none" stroke="#fff4d2" stroke-width="1.3" opacity=".58"/>
      ${repeat(8, (i) => `<circle cx="${16 + i * 2.7}" cy="${tea - 6 + i * i * 0.068}" r="${0.36 + (i % 3) * 0.25}" fill="#d5a365"/>`)}
    </g>
    ${winter ? peppermint() : ''}
    <g opacity="${t}">
      <path d="M14 11q3 0 3 5v9q-1 3 -3 0v-9l-3 -5Zm4 -1h3v6h-2Z" fill="#844622" opacity=".65"/>
      <path d="M-42 5Q-11 18 36 7" stroke="#935625" stroke-dasharray="9 4 18 3 3 16" stroke-width="1.6" fill="none"/>
    </g>
    ${teaBag}
  </g>`
}

export function desk(date: Date, birth: Date | null, t: number, details: boolean, choice: Stationery) {
  const { day, year } = yearProgress(date)
  const party = birthday(birth, year)?.getTime() === date.getTime()
  const winter = date.getUTCMonth() === 11 && date.getUTCDate() >= 20 && date.getUTCDate() <= 25
  const note = sticky(date, birth, choice, t > 0)
  const objects = details && (party || day >= 4)
  if (!note && !objects) return ''
  return `<g>${materials}${note}
    ${objects && day >= 35 ? pencil(t) : ''}
    ${objects ? (party ? cupcake() : mug(t, date.getUTCDay(), winter)) : ''}
  </g>`
}
