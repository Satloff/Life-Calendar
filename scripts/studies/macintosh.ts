import { progressLine, yearSummary } from '../../lib/year-view'
import { themes } from '../../lib/themes'
import { yearProgress } from '../../lib/calendar'
import { screen } from './crt'
import { repeat } from './study'

export const desktopBlue = '#809eb2'
export const editions = ['Classic', 'Wear'] as const
export type Edition = (typeof editions)[number]
const display =
  'M-110 31Q0 21 110 31Q118 32 118 41Q124 118 118 206Q117 215 108 216Q0 224 -108 216Q-118 215 -118 206Q-124 116 -118 41Q-118 32 -110 31Z'
const definitions = `<defs>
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

function screw(x: number, y: number, angle: number) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})"><rect x="-2.7" y="-2" width="5.4" height="14" fill="#434139"/><path d="M-4 2H4M-4 6H4M-4 10H4" stroke="#8f8771" stroke-width="1.8"/><rect x="-7" y="-6" width="14" height="6" rx="2" fill="#6b6557"/></g>`
}

const circuit = `<rect x="-143" y="230" width="286" height="143" rx="7" fill="#383831"/>
  <rect x="-131" y="242" width="263" height="117" fill="#46665b"/>
  ${repeat(12, (i) => `<path d="M${-124 + 22 * i} 351v-25l13 -13v-36" opacity=".75" stroke="#b8a464" fill="none" stroke-width="2.5"/>`)}
  ${repeat(4, (i) => `<g transform="translate(${-109 + i * 66} 304)"><rect x="-4" width="37" height="35" fill="#252d2d"/>${repeat(5, (j) => `<path d="M-9 ${j * 7 + 4}h8m31 0h8" stroke="#c5bd9e" stroke-width="3.5"/>`)}</g>`)}
  <path d="M-134 358H130" stroke="#beb492" stroke-width="8"/>`
const disk = `<rect width="99" height="101" rx="4" fill="#393b39"/>
  <path d="M20 0H81V32H20Z" fill="#8e8c7d"/><path d="M60 4H73V27H60Z" fill="#323331"/>
  <rect x="11" y="47" width="77" height="52" rx="3" fill="#ede2c3"/><path d="M11 53H88" stroke="#c3613c" stroke-width="10"/>
  <path d="M19 68H75M19 78H68M19 88H54" stroke="#968d77" stroke-width="2"/>`

const lerp = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)))
function wearMarks(t: number) {
  const marks = repeat(Math.floor(62 * t), (i) => {
    const x = -139 + ((i * 79) % 277),
      y = 237 + ((i * 109) % 106)
    const length = 1 + ((i * 47) % 10)
    return `<path d="M${x} ${y}l${length} ${Math.cos(i * 37) * length * 0.54}" stroke="${i % 3 ? '#775636' : '#ffedc1'}" opacity=".38" stroke-width="${0.5 + (i % 3) * 0.6}"/>`
  })
  const crack = (from: number, to: number, d: string) =>
    `<path d="${d}" stroke-dasharray="${lerp(t, from, to) * 300} 400"/>`
  return (
    marks +
    `<g fill="none" stroke="#544736" stroke-width="2.2">
  ${crack(0.17, 0.56, 'M-150 198l17 -11 -4 -18 13 -20')}
  ${crack(0.32, 0.85, 'M149 87l-16 -9 -6 -30 -21 -14 5 -15 -25 -19')}
  ${crack(0.42, 0.89, 'M93 347l-10 -31 6 -14 -25 -8 -10 -16 -33 -15 -11 -35')}
  ${crack(0.5, 0.93, 'M64 294l-16 16 -20 4 -10 31')}
  ${crack(0.3, 0.7, 'M-122 345l6 -13 -18 -7 -16 -20')}
 </g>`
  )
}

function computer(date: Date, birth: Date | null, t: number) {
  const slip = lerp(t, 0.43, 0.63),
    fall = lerp(t, 0.63, 0.7),
    base = lerp(t, 0.51, 0.82),
    split = lerp(t, 0.72, 1)
  const tilt = lerp(t, 0.32, 0.99) * 5.5
  const frame = lerp(t, 0.56, 0.97)
  const shell = `<path d="M-150 348V12Q-150 0 -138 0H138Q150 0 150 12V348Z" fill="url(#ivory)"/>
    <path d="M-148 345V12Q-148 2 -136 2H138" fill="none" stroke="#fdf1d2" stroke-width="3" opacity=".53"/>
    <rect x="-150" width="300" height="347" rx="10" fill="#9f682d" opacity="${t * 0.43}"/>`
  const tear = `M149 237l-24 14 -42 -14 -13 25 -52 20 -9 24 -34 12 -18 30H151Z`
  const missing =
    split > 0
      ? `<clipPath id="case"><path fill-rule="evenodd" clip-rule="evenodd" d="M-151 -1H152V349H-151Z ${tear}"/></clipPath>`
      : ''
  const part = slip
    ? `<g transform="translate(${16 + 151 * fall} ${281 + 136 * fall}) rotate(${5 * slip + 33 * fall}) scale(1 ${0.08 + slip * 0.65 + fall * 0.27})">${disk}</g>`
    : ''
  const bezel = `<g transform="rotate(${frame * 3} -114 28)">
  <rect x="-131" y="17" width="261" height="211" rx="7" fill="url(#inset)" stroke="#c1b08a" stroke-width="1.2"/>
  <path d="${display}" stroke="#4b4539" stroke-width="3" fill="url(#glass)"/>
  ${screen(date, birth, t)}
  <path fill="url(#scan)" d="${display}"/>
  ${t > 0.55 ? `<path d="M-113 209l10 -17 -7 -8 4 -15 -7 -18m10 41l5 7 2 7M115 42l-15 11 3 16 -11 10" stroke="#f1eace" opacity="${frame * 0.62}" stroke-width="2" fill="none" stroke-dasharray="${frame * 180} 300"/>` : ''}
  </g>`
  const tag = `<g transform="translate(-120 313) rotate(${lerp(t, 0.35, 0.79) * -32})">${badge}</g>`
  const tape =
    t > 0.24
      ? `<g transform="rotate(-36 -141 182)"><rect x="-160" y="152" width="37" height="73" rx="2" fill="#bba578" opacity=".88"/><path d="M-157 156V221M-152 154V224M-129 154V224" stroke="#ead4ad" opacity=".65" stroke-width="2"/></g>`
      : ''
  const wires = base
    ? `<g transform="translate(-89 348) scale(1 ${base})" fill="none" stroke-width="6">
   <path d="M0 0C-86 60 46 44 0 100" stroke="#964932"/><path d="M19 6Q-13 82 73 68" stroke="#35332d"/>
   <path d="M192 -65C88 96 286 -27 155 130" stroke="#d6a641"/>
   </g>`
    : ''
  return `<g transform="rotate(${tilt} 0 196)">
  ${missing}${circuit}
  <g transform="translate(${-base * 51} ${base * 91}) rotate(${base * 16} 0 354)">${panel}</g>
  ${wires}
  <g ${split ? 'clip-path="url(#case)"' : ''}>${shell}${wearMarks(t)}${tag}${drive}</g>
  ${frame ? `<rect x="-128" y="16" width="253" height="204" rx="8" fill="#464338"/>` : ''}
  ${bezel}${tape}
  ${split ? `<g transform="translate(${split * 61} ${split * 137}) rotate(${split * 22} 130 256)"><path d="${tear}" fill="#b99b69" stroke="#7d694e" stroke-width="3"/>${drive}</g>` : ''}
  ${part}
  </g>
  ${t > 0.36 ? screw(-145, 414 + base * 75, 62) : ''}
  ${t > 0.57 ? screw(162, 408 + base * 77, 124) : ''}
  ${t > 0.83 ? screw(33, 498, -54) + screw(-215, 444, -14) : ''}
  ${t > 0.91 ? `<path d="M-143 507l14 -21 11 18ZM48 522l15 -14 12 19Z" fill="#c5ab7d"/>` : ''}`
}

export function macintosh(date: Date, birth: Date | null, edition: Edition, count = false) {
  const { day, total, year, left } = yearProgress(date)
  const t = edition === 'Wear' ? (day - 1) / (total - 1) : 0
  const body = `<g transform="translate(0 489) scale(1.48) translate(0 -191)">${definitions}${computer(date, birth, t)}</g>`
  return count ? { body, footer: progressLine(yearSummary(year, left), themes.midnight) } : body
}
