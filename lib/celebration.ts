import { specialDays } from './special-days'
import { label } from './label'
import type { Theme } from './themes'

export type Celebration =
  | { kind: 'birthday'; age: number; days: number }
  | { kind: keyof typeof specialDays | 'valentine' | 'thanksgiving' | 'christmas' | 'lights' | 'hanukkah' }

const gold = '#ffb333'
const red = '#fa4349'
const raspberry = '#bf1742'
const cream = '#fff1ce'
const green = '#12876b'

function star(x: number, y: number, r: number, color: string) {
  return `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${color}" d="M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z"/>`
}

function flame(x: number, y: number) {
  return `<g transform="translate(${x} ${y})"><path fill="#ff611a" d="M0 -38 Q28 0 0 0 Q-26 0 0 -38"/><path fill="${gold}" d="M0 -21 Q14 -1 0 0 Q-14 -1 0 -21"/></g>`
}

function cake(age: number, ink: string) {
  const digits = String(age)
  const step = Math.min(72, 202 / digits.length)
  const candles = age
    ? Array.from(digits, (digit, i) => {
        const x = (i - (digits.length - 1) / 2) * step
        const height = Math.min(108, step * (digits.length > 2 ? 1.25 : 1.55))
        return flame(x, -20 - height * 0.74) + label(digit, x, -12, height, red, 9, 0)
      }).join('')
    : flame(0, -98) + '<rect x="-10" y="-92" width="20" height="88" rx="4" fill="#ff5459"/>'
  return `
    ${star(-131, -80, 19, gold)}${star(144, -32, 17, red)}${star(96, -113, 12, ink)}${star(-157, 50, 12, green)}
    <path stroke-width="10" d="M-150 -12l-11 -14M118 -71l12 -16M149 52l10 -12" stroke="${green}"/>
    <path stroke-width="10" d="M-103 -113l-10 -17M-176 18l-12 3M169 9l17 -6" stroke="${red}"/>
    <path d="M-115 -41l8 -19M108 32l18 -6M-130 87l-12 6" stroke="${gold}" stroke-width="10"/>
    ${candles}
    <path d="M-104 0H104V99H-104Z" fill="#fcb645"/>
    <path d="M-104 54H104V72H-104Z" fill="${raspberry}"/>
    <path d="M-110 16Q-110 -7 -87 -7H87Q110 -7 110 16V25
      q-22 30 -44 0 q-22 30 -44 0 q-22 30 -44 0 q-22 30 -44 0 q-22 30 -44 0Z" fill="#ff8295"/>
    <path d="M-94 10l11 5M-56 21l12 -8M-18 10l13 7M28 19l9 -9M77 11l9 7" stroke="${cream}" stroke-width="6"/>
    <path fill="${ink}" d="M-130 98H130Q130 117 105 117H11V138L50 149V155H-50V149L-11 138V117H-105Q-130 117 -130 98"/>
  `
}

function valentine() {
  return `<path fill="${red}" d="M0 -69C-63 -164 -205 -55 -108 42L0 143L108 42C205 -55 63 -164 0 -69Z"/>
    <path fill="${raspberry}" d="M0 -69V143L108 42C205 -55 63 -164 0 -69Z"/>
    <path fill="#ff8f92" d="M0 143L-108 42Q-143 6 -138 -34Z"/>
    ${star(-66, -42, 24, cream)}${star(-152, 69, 15, gold)}${star(66, -142, 16, gold)}${star(155, -91, 11, red)}${star(117, 88, 22, gold)}`
}

// Pumpkin pie with a fluted crust and three vents.
function pie() {
  return `<path d="M-145 10L-103 109H103L145 10Z" fill="#b5512e"/>
   <path d="M-141 22L-111 93H111L141 22Z" fill="#e77a21"/>
   <path d="M-142 22Q-124 -48 0 -48Q124 -48 142 22Z" fill="#ffa723"/>
   <path d="M-66 -7l-13 19M0 -13v22M66 -7l13 19" stroke="#9e3b1e" stroke-width="12" stroke-linecap="round"/>
   <path d="M-151 27q18 -22 38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0" stroke="#ffcc68" stroke-width="22" stroke-linecap="round"/>
   <path d="M-49 -72q12 -12 0 -26t0 -26 M0 -82q12 -13 0 -32t0 -32 M49 -72q12 -12 0 -26t0 -26" stroke="#cf9464" stroke-width="10" stroke-linecap="round"/>
   ${star(-108, -79, 18, gold)}${star(135, -49, 12, gold)}`
}

function fir() {
  return `<path d="M-18 90H18V151H-18Z" fill="#ba6637"/>
    <path fill="${green}" d="M0 -124L-87 -19H-53L-117 47H-78L-143 114H143L78 47H117L53 -19H87Z"/>
    <path fill="#0b604f" d="M0 -124V114H143L78 47H117L53 -19H87Z"/>
    <path fill="${gold}" d="M0 -183L10 -160L36 -158L16 -141L22 -115L0 -129L-22 -115L-16 -141L-36 -158L-10 -160Z"/>
    <g fill="${red}"><circle cx="18" cy="-42" r="12"/><circle cx="-39" cy="7" r="12"/><circle cx="52" cy="78" r="12"/></g>
    <g fill="${gold}"><circle cx="-58" cy="79" r="10"/><circle cx="42" cy="17" r="10"/></g>
    ${star(-115, -66, 16, gold)}${star(108, -91, 11, gold)}${star(152, 25, 12, red)}`
}

function lights() {
  // First night. The central helper candle and the rightmost light are lit.
  return `<g stroke="${gold}" stroke-width="12"><path d="M0 -96V100M-69 110H69"/>
  ${[32, 64, 96, 128].map((r) => `<path d="M${-r} -54V-46a${r} ${r} 0 0 0 ${2 * r} 0V-54"/>`).join('')}</g>
  ${Array.from({ length: 9 }, (_, i) => `<path stroke="#669af6" stroke-width="13" d="M${(i - 4) * 32} ${i === 4 ? -96 : -54}v-24"/>`).join('')}
  ${flame(0, -124)}${flame(128, -82)}`
}

export function celebrationArt(event: Celebration, colors: Theme) {
  switch (event.kind) {
    case 'birthday':
      return cake(event.age, colors.done)
    case 'valentine':
      return valentine()
    case 'thanksgiving':
      return pie()
    case 'christmas':
      return fir()
    case 'hanukkah':
      return lights()
    case 'lights':
      return `<g transform="translate(-91 0) scale(.59)">${fir()}</g><g transform="translate(88 14) scale(.59)">${lights()}</g>`
    default:
      return specialDays[event.kind]()
  }
}
