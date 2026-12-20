import { instantPrint, type Print } from './instant-print'
import { desk } from './desk'
import type { Stationery } from './stationery'
import { material } from './wear-map'
import { progressLine, yearSummary } from '../year-view'
import { type Theme } from '../themes'
import { caption } from '../caption'
import { dailyNote } from '../events'
import { almanac } from '../almanac'
import { desktop } from './palette'
import { yearProgress } from '../calendar'
import { screen, screenEvent, type Message } from './crt'
import { repeat } from '../repeat'

export { desktopBlue } from './palette'
export const editions = ['Classic', 'Wear'] as const
export type Edition = (typeof editions)[number]
const display =
  'M-110 31Q0 21 110 31Q118 32 118 41Q124 118 118 206Q117 215 108 216Q0 224 -108 216Q-118 215 -118 206Q-124 116 -118 41Q-118 32 -110 31Z'
const definitions = `<defs>
  <radialGradient id="contact"><stop stop-color="#121b21" stop-opacity=".74"/><stop offset="1" stop-color="#172735" stop-opacity="0"/></radialGradient>
  <linearGradient id="ivory" x1="0" y1="0" x2=".9" y2="1">
    <stop stop-color="#e4daba"/><stop offset=".6" stop-color="#dbd0ab"/><stop offset="1" stop-color="#d1c29c"/>
  </linearGradient>
  <linearGradient id="inset" x1="0" y1="0" x2=".8" y2="1">
    <stop stop-color="#ae9e7c"/><stop offset=".45" stop-color="#c2b28d"/><stop offset="1" stop-color="#e5dbb9"/>
  </linearGradient>
  <radialGradient id="glass" cx=".5" cy=".46" r=".69">
    <stop stop-color="#383c3a"/><stop offset=".83" stop-color="#2d302f"/><stop offset="1" stop-color="#1a1b1a"/>
  </radialGradient>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".13"/></pattern>

  <clipPath id="emblem"><path d="M0 -6C-1 -10 1 -13 5 -13Q5 -8 0 -6M0 -4C-12 -11 -11 4 -6 9C-3 13 -2 8 1 10Q6 12 9 4Q2 0 8 -5Q5 -8 0 -4"/></clipPath>
</defs>`
const badge = `<rect x="-12" y="-13" width="24" height="26" rx="4" stroke="#ae9f77" stroke-width="1.3" fill="#ebe1bf"/>
<g clip-path="url(#emblem)">${['#64984b', '#f4be45', '#df7d31', '#bb4337', '#85548b', '#397e99'].map((fill, i) => `<rect x="-10" y="${i ? i * 3 - 7 : -14}" width="20" height="${i ? 3.1 : 10.1}" fill="${fill}"/>`).join('')}</g>`
const drive = `<rect x="72" y="269" width="53" height="29" rx="2" fill="url(#inset)"/>
<path d="M72 269H125V298H120V275H72Z" fill="#ab986e" opacity=".53"/>
<path d="M13 282H119" stroke="#f8e6c0" stroke-width="8"/>
<path d="M13 281H119" stroke="#39362e" stroke-width="5"/>`
const port = `<rect width="50" height="20" rx="3" stroke="#6d624a" stroke-width="1.6" fill="#c4b794"/>
<rect x="32" y="2" width="15" height="16" rx="1.5" fill="#383431"/><rect x="35" y="4" width="3" height="11" fill="#6e6651"/>`
const panel = `<path d="M-149 348H149V382H-149Z" fill="#bcaf8a"/>
<path d="M-149 348H149V351H-149Z" fill="#a89b76"/><g transform="translate(74 355)">${port}</g>`

// Classic's original board is barely visible through the join at the foot of the case.
const board = `<rect x="-143" y="230" width="286" height="143" rx="7" fill="#383831"/>
  <rect x="-131" y="242" width="263" height="117" fill="#46665b"/>
  ${repeat(12, (i) => `<path d="M${-124 + 22 * i} 351v-25l13 -13v-36" opacity=".75" stroke="#b8a464" fill="none" stroke-width="2.5"/>`)}
  ${repeat(4, (i) => `<g transform="translate(${-109 + i * 66} 304)"><rect x="-4" width="37" height="35" fill="#252d2d"/>${repeat(5, (j) => `<path d="M-9 ${j * 7 + 4}h8m31 0h8" stroke="#c5bd9e" stroke-width="3.5"/>`)}</g>`)}
  <path d="M-134 358H130" stroke="#beb492" stroke-width="8"/>`

const phase = (t: number, start: number, end: number) => Math.max(0, Math.min(1, (t - start) / (end - start)))

// The fracture follows the drive slot, then runs through the bottom lip.
// One contour cuts both pieces so the grain and the chipped edge register.
const lowerBreak = 'l1 3 -6 9 2 5 -6 12 -4 2 -1 5 -8 4 -1 6 -4 2 -3 10 -6 9'
const fracture = 'M150 235l-8 8 -1 5 -5 2 -3 8 -9 11 -1 8 -4 4H13' + lowerBreak
const upper = fracture + 'H-150V11Q-150 0 -138 0H138Q150 0 150 12Z'
const shard = fracture + 'H150Z'
const outline = 'M-150 348V12Q-150 0 -138 0H138Q150 0 150 12V348Z'
const shell = `<path d="${outline}" fill="url(#ivory)"/>
    <path d="M-148 345V12Q-148 2 -136 2H138" fill="none" stroke="#fdf1d2" stroke-width="3" opacity=".53"/>
    <rect x="-131" y="17" width="261" height="211" rx="7" fill="url(#inset)" stroke="#c1b08a" stroke-width="1.2"/>
    <path d="${display}" stroke="#4b4539" stroke-width="3" fill="url(#glass)"/>${drive}`

function mountingBolt(x: number, y: number) {
  return `<g transform="translate(${x} ${y})">
    <circle r="5.4" fill="#141411"/><circle cy="-.6" r="4" fill="url(#steel)"/>
    <path stroke="#242420" stroke-width="1.5" d="M-2.4 -2L2 1.3M-2 1L2 -2.3"/>
  </g>`
}
const chassis = `<defs>
  <clipPath id="inside"><rect x="-147" y="223" width="294" height="154" rx="4"/></clipPath>
  <linearGradient id="steel" x2=".18" y2="1">
    <stop stop-color="#c6bfb0"/><stop offset=".33" stop-color="#767267"/>
    <stop offset=".76" stop-color="#454442"/><stop offset="1" stop-color="#80786b"/>
  </linearGradient>
  <linearGradient id="cavity" x2="0" y2="1">
    <stop stop-color="#0a0a09"/><stop offset=".7" stop-color="#161610"/><stop offset="1" stop-color="#35312a"/>
  </linearGradient>
  <linearGradient id="shade" x2=".12" y2="1">
    <stop stop-color="#080706"/><stop offset="1" stop-color="#0f0d08" stop-opacity="0"/>
  </linearGradient>
  </defs>
  <rect x="-147" y="218" width="294" height="159" rx="4" fill="url(#cavity)"/>
  <path d="M-146 363H146V376H-146Z" fill="url(#steel)"/>
  <path d="M-143 367H142M-143 374H142" stroke="#181914" stroke-width="2"/>
  <path d="M-136 356H125V361H-136Z" fill="#2b513c" stroke="#797044" stroke-width="1"/>
  ${repeat(
    2,
    (i) => `<g transform="translate(${-39 + 48 * i} 343)">
    <path d="M0 1H39V12H0Z" fill="#27281f" stroke="#090a08" stroke-width="2"/>
    ${repeat(8, (j) => `<path d="M${2 + j * 5} 9v6" stroke="#978e78" stroke-width="2.4"/>`)}
  </g>`,
  )}
  <path d="M-6 260H130V312H12V320H-6Z" fill="url(#steel)"/>
  <path d="M-5 268H128V298H-5Z" fill="#282722"/>
  <path d="M2 272H125V290H2Z" fill="#0b0a08"/>
  <path d="M3 289H121V291H3Z" fill="#776e5b"/>
  <path d="M-4 301H127" stroke="#aea99d" stroke-width="1.2"/>
  ${repeat(7, (i) => `<rect x="${22 + i * 12}" y="303" width="8" height="4.5" rx="2" fill="#181916"/>`)}
  <path d="M129 232h15v130h-15Z" fill="url(#steel)"/>
  <path d="M142 232V361" stroke="#aca190" stroke-width="1.5"/>
  ${repeat(5, (i) => `<rect x="132" y="${262 + i * 11}" width="7" height="6" rx="1" fill="#1b1915"/>`)}
  ${mountingBolt(136, 249)}${mountingBolt(136, 351)}${mountingBolt(117, 305)}${mountingBolt(6, 305)}
  <path d="M23 314h73v6H23Z" fill="#3e4230"/>
  <path d="M52 317C52 328 85 322 81 340L72 357" stroke="#171711" stroke-width="29" fill="none"/>
  ${repeat(12, (i) => `<path d="M${39 + i * 2} 317C${39 + i * 2} 328 ${72 + i * 2} 322 ${68 + i * 2} 340l-9 17" stroke="${i === 0 ? '#8f3c2d' : '#9c9079'}" stroke-width="1.6" fill="none"/>`)}
  <g fill="none" stroke-width="3">
    <path d="M120 292C144 341 96 315 110 357" stroke="#84331e"/>
    <path d="M125 296C134 347 96 324 104 357" stroke="#ac8337"/>
    <path d="M122 293C140 336 101 322 107 357" stroke="#191716"/>
  </g>
  <path d="M96 350h20v9H96Z" fill="#aa9d7b"/>
  <g clip-path="url(#inside)">
    <use xlink:href="#patina" y="-164" opacity=".36"/>
    <path d="${fracture}" transform="translate(2 5)" stroke-width="14" stroke="#090705" opacity=".48" fill="none"/>
    <path d="${fracture}" transform="translate(3 6)" stroke-width="27" stroke="#0b0805" opacity=".22" fill="none"/>
    <path d="M-148 223H147V328H-148Z" fill="url(#shade)" opacity=".74"/>
  </g>`

// A dark fissure with a thin sunlit fracture face. Each branch starts at a stress point.
function cracks(t: number) {
  const cut = (from: number, to: number, path: string, length: number, width: number) => {
    if (t <= from) return ''
    const run = phase(t, from, to) * length
    return `<g fill="none" stroke-dasharray="${run} 500" stroke-linejoin="round">
      <path d="${path}" stroke="#ffebba" opacity=".63" stroke-width="${width + 0.45}" transform="translate(.6 .9)"/>
      <path d="${path}" stroke="#34291e" stroke-width="${width}"/>
    </g>`
  }
  return (
    cut(0.24, 0.48, 'M-130 223l-4 2 -2 6 -6 4 -1 3 -7 4', 29, 1.35) +
    cut(0.33, 0.55, 'M-136 231l2 2 -1 6 5 9 -1 5 4 12', 38, 0.65) +
    cut(0.36, 0.59, 'M131 25l4 -4 1 -7 5 -3 -1 -4 4 -5', 30, 1.4) +
    cut(0.44, 0.64, 'M136 14l-6 -2 -4 -6 -6 -2 -3 -4', 25, 0.85) +
    cut(0.39, 0.72, 'M13 281' + lowerBreak, 93, 1.45) +
    cut(0.45, 0.76, 'M4 310l-9 -3 -6 4 -4 -2 -8 8 -7 1 -11 8', 55, 0.76) +
    cut(0.53, 0.72, 'M119 281l4 -4 1 -8 9 -11 3 -8 5 -2 1 -5 8 -8', 63, 1.6) +
    cut(0.61, 0.79, 'M-108 323l7 7 -2 4 9 7 1 7', 37, 1.2)
  )
}

function glassDamage(t: number) {
  const impact = phase(t, 0.56, 0.72)
  if (!impact) return ''
  // Spokes from the upper right. Keep the messages and progress bar unobstructed.
  const rays =
    'M111 45L102 49 96 47 80 55 73 55 60 64 53 66M111 45L94 34 78 32 68 28M111 45L103 65 102 77 93 96 94 104 88 115M111 45L113 61 120 74M111 45L117 37M111 45L115 35 113 31M111 45L119 46M111 45L97 42 85 42 77 40 42 46'
  return `<g fill="none" stroke-linejoin="round" opacity="${impact * 0.83}">
    <path d="${rays}" stroke="#030602" stroke-width="1.6"/>
    <path d="${rays}" stroke="#dadacb" stroke-width=".79" transform="translate(-.5 -.4)"/>
    <path d="M116 37L110 36 106 40 103 43 105 48 108 53 113 55 118 52M94 34L92 42 91 49 102 68 115 65M81 55L85 67 102 78 119 80M103 67L92 76 79 94M96 48L90 59M111 46L93 59 82 74M93 96L80 108M104 41L111 44 115 41 111 48 117 48" stroke="#b8b8aa" stroke-width=".55"/>
    <path fill="#c8c7b7" d="M108 41l5 1 -1 5 -3 2 1 -4 -4 -1Z"/>
  </g>`
}

function abrasion(t: number) {
  const chipped = phase(t, 0.68, 0.86)
  return `<g opacity="${chipped}">
    <path d="M118 0L123 4L127 6L130 12L136 14L142 11L140 6L145 3Q143 0 137 0Z" fill="#7f6a48"/>
    <path d="M118 0L125 3L131 10L136 11L141 9L140 6L144 2Q143 0 137 0Z" fill="#332e23"/>
    <path d="M123 4L128 6L130 11L135 14L131 14Z" fill="#f1d399"/>
    <path d="M-150 242l7 -5 7 -6 -4 12 -10 4Z" fill="#503c26"/>
    <path d="M-150 244l8 -4 4 -4 -3 7 -9 4Z" fill="#bc9b64"/>
  </g>
  <g fill="none" stroke-linecap="round" opacity="${t * 0.75}">
    <path d="M-148 293l6 -8m-5 12l2 -3M-32 239l16 1 15 -1m-12 4l34 -3M30 278l-7 -5 -5 -2m15 7l-4 -2M131 292l15 4M-130 319l22 -4m-14 4l18 -3" stroke="#f9ebc5" stroke-width="1.2"/>
    <path d="M-131 318l18 -3m-16 5l8 -2M30 277l-8 -5M-10 243l11 -1m-149 54l6 -8m-6 21l7 -8m-2 0l3 -4" stroke="#4f402a" stroke-width=".8"/>
  </g>`
}

// Anchor the feet to the top edge, just inside the corner that chips away on Wear.
const duck = `<g aria-label="Pink rubber duck" transform="translate(88 0)">
  <defs>
    <radialGradient id="duckHead" cx=".34" cy=".24" r=".78">
      <stop stop-color="#ffc4da"/><stop offset=".62" stop-color="#ff86af"/><stop offset="1" stop-color="#db4f83"/>
    </radialGradient>
    <linearGradient id="duckBody" x2=".14" y2="1">
      <stop stop-color="#ffaccb"/><stop offset=".48" stop-color="#ff87b1"/><stop offset=".88" stop-color="#e05785"/><stop offset="1" stop-color="#a93662"/>
    </linearGradient>
    <radialGradient id="duckShadow">
      <stop stop-color="#463022" stop-opacity=".65"/><stop offset="1" stop-color="#463022" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="2" cy="1" rx="24" ry="2.6" fill="url(#duckShadow)"/>
  <path d="M-16 -17C-21 -12 -18 -3 -11 -.5Q0 1 11 -.5C18 -2 23 -10 22 -20Q22 -23 20 -21C12 -15 9 -20 3 -20Z" fill="url(#duckBody)"/>
  <path d="M-5 -13C0 -20 9 -12 16 -16C13 -5 0 -3 -5 -9Z" fill="#c94877"/>
  <path d="M-5 -13C1 -21 10 -13 16 -17C13 -7 1 -5 -4 -10Z" fill="url(#duckHead)"/>
  <circle cx="-8" cy="-26" r="12" fill="url(#duckHead)"/>
  <path d="M-16 -32Q-13 -36 -9 -36" stroke="#ffebf1" stroke-linecap="round" stroke-width="1.8" fill="none"/>
  <circle cx="-13" cy="-27" r="2.35" fill="#291a28"/><circle cx="-13.7" cy="-27.8" r=".74" fill="#fff"/>
  <path d="M-19 -24Q-23 -22 -26 -23Q-29 -22 -25 -19Q-19 -14 -15 -21Z" fill="#d85a27"/>
  <path d="M-19 -25Q-21 -22 -26 -24C-30 -22 -24 -18 -15 -21Z" fill="#ffb539"/>
</g>`

// The chassis stays on the desk when the lower panel comes loose.
const caseShadow = `<g fill="url(#contact)">
  <ellipse cx="17" cy="380" rx="202" ry="22" opacity=".54"/>
  <ellipse cx="8" cy="378" rx="171" ry="10" opacity=".68"/>
</g>`
const panelShadow = `<g fill="url(#contact)">
  <ellipse cx="6" cy="384" rx="173" ry="9" opacity=".72"/>
  <ellipse cx="1" cy="382" rx="162" ry="4"/>
</g>`

function computer(date: Date, event: Message | null, t: number, props: string) {
  const displayContents = screen(date, event, t) + `<path fill="url(#scan)" d="${display}"/>`
  if (!t)
    return (
      caseShadow +
      panelShadow +
      board +
      panel +
      shell +
      `<g transform="translate(-120 313)">${badge}</g>` +
      displayContents +
      props
    )
  const split = phase(t, 0.72, 1)
  const sag = phase(t, 0.52, 0.72) * 2 + split * 19
  const aging = Math.min(1, 1.16 * t ** 0.86)
  const drop = `rotate(${sag} -141 348)`
  return `<g xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs>
      <image id="patina" x="-150" y="0" width="300" height="542" xlink:href="${material()}"/>
      <g id="molding">${shell}${panel}<use xlink:href="#patina" opacity="${aging}"/>
        <g opacity="${t * 0.86}" transform="translate(74 355)">${port}</g>
        <g opacity="${1 - t * 0.34}" transform="translate(-120 313)">${badge}</g>
        ${abrasion(t)}
      </g>
      <clipPath id="front"><path d="${split ? upper : outline}"/></clipPath>
      <clipPath id="foot"><rect x="-149" y="348" width="298" height="34"/></clipPath>
      ${split ? `<clipPath id="case"><path d="${shard}"/></clipPath>` : ''}
    </defs>
    ${caseShadow}
    <g transform="${drop}">${panelShadow}</g>
    ${sag ? chassis : ''}
    <g transform="${drop}">
      <path fill="#413d32" d="M-149 348h298v34h-298Z"/>
      ${sag ? '<path fill="#66573e" d="M-142 348l5 -4h284l2 4Z"/>' : ''}
      <g clip-path="url(#foot)"><use xlink:href="#molding"/></g>
      ${
        split
          ? `<g>
        <path d="${shard}" transform="translate(-3 -3)" fill="#876e4c"/>
        <g clip-path="url(#case)"><use xlink:href="#molding"/></g>
        <path d="${fracture}" fill="none" stroke="#dec48c" stroke-width="1.1"/>
        <path d="M12 281l13 1 3 3 -13 -2 -2 2Zm121 -23l-8 14 -1 7 -7 2 4 -6Z" fill="#6e5130"/>
      </g>`
          : ''
      }
    </g>
    <g clip-path="url(#front)"><use xlink:href="#molding"/>${cracks(t)}</g>
    ${displayContents}
    ${glassDamage(t)}
    ${props}
  </g>`
}

export type ComputerOptions = {
  wear?: boolean
  count?: boolean
  details?: boolean
  choice?: Stationery
  photo?: Print
  facts?: boolean
  colors?: Theme
}

export function macintosh(
  date: Date,
  birth: Date | null,
  edition: Edition,
  {
    count = false,
    details = true,
    choice = 'rotate',
    photo = 'sample',
    facts = false,
    colors = desktop,
  }: ComputerOptions = {},
) {
  const { day, total, year, left } = yearProgress(date)
  const t = edition === 'Wear' ? (day - 1) / (total - 1) : 0
  const note = dailyNote(date, birth)
  const event = screenEvent(date, birth, note)
  const props = desk(date, birth, t, details && edition === 'Wear', choice)
  // Leave room for the pencil and the fully detached front on December 31.
  const position = facts ? 'translate(0 435) scale(1.38)' : 'translate(0 489) scale(1.48)'
  // The print sits behind the entire case, including its outer bevel.
  let body = `<g transform="${position} translate(0 -191)">${definitions}${instantPrint(photo)}${computer(date, event, t, props)}${duck}</g>`
  if (facts) {
    // When the CRT already delivers the greeting, use the underlying day's fact.
    const birthday = note.celebration?.kind === 'birthday' ? note.celebration : null
    const fact = birthday?.days
      ? {
          icon: 'sun' as const,
          title: 'Since the day you were born',
          text: birthday.days.toLocaleString('en-US') + ' days on Earth.',
        }
      : note.title || !event
        ? note
        : almanac(date, day)
    body += `<g transform="translate(0 -42)">${caption(day, colors, fact, true)}</g>`
  }
  return count ? { body, footer: progressLine(yearSummary(year, left), colors) } : body
}
