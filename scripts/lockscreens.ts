// Presentation only. Device controls, date and time never enter the wallpaper PNG.
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { parse } from '@shuding/opentype.js'
import { wallpaper } from '../lib/wallpaper'
import type { Layout } from '../lib/constants'
import type { ThemeName } from '../lib/themes'

const clockFont = parse(
  Uint8Array.from(readFileSync(process.argv[2] || 'public/fonts/DepartureMono-Regular.otf')).buffer,
)
function type(value: string, x: number, y: number, size: number, ink: string, tracking = 0) {
  const width = clockFont.getAdvanceWidth(value, size) + tracking * (value.length - 1)
  let cursor = x - width / 2
  return Array.from(value, (c) => {
    const path = clockFont.getPath(c, cursor, y, size).toPathData(2)
    cursor += clockFont.getAdvanceWidth(c, size) + tracking
    return `<path fill="${ink}" d="${path}"/>`
  }).join('')
}
const samples: [Layout, ThemeName, string][] = [
  ['days', 'amber', '2027-05-29'],
  ['orbit', 'paper', '2027-09-05'],
  ['months', 'midnight', '2027-07-20'],
]
async function phone([layout, theme, date]: (typeof samples)[number]) {
  const url = new URL('/api/' + layout, 'https://example.org')
  url.search = new URLSearchParams({
    width: '1206',
    height: '2622',
    date,
    theme,
    birthdate: '1992-08-12',
  }).toString()
  const response = await wallpaper(new Request(url), layout)
  const bytes = Buffer.from(await response.arrayBuffer())
  const ink = theme === 'paper' ? '#2d2d2d' : '#fff9f0'
  const label = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    weekday: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
  const content = `<svg xmlns="http://www.w3.org/2000/svg" width="1206" height="2622" viewBox="0 0 402 874">
    <rect x="141" y="15" width="120" height="36" rx="18" fill="#070706"/>
    ${type(label, 201, 101, 20, ink, -0.5)}
    ${type('9:41', 201, 193, 114, ink, -6)}
    <g fill="${ink}" opacity=".14">
      <circle cx="66" cy="788" r="26"/><circle cx="336" cy="788" r="26"/>
    </g>
    <g fill="${ink}">
      <path d="M59 776h14v3H59zM59 781h14l-4 6v12h-6v-12z"/>
      <path fill-rule="evenodd" d="M324 783h5l3-4h8l3 4h5v15h-24z M331 790a5 5 0 1 0 10 0a5 5 0 1 0 -10 0"/>
      <rect x="131" y="859" width="140" height="5" rx="2.5"/>
    </g>
  </svg>`
  const mask = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1206" height="2622"><rect width="1206" height="2622" rx="169"/></svg>',
  )
  const screen = await sharp(bytes)
    .ensureAlpha()
    .composite([{ input: Buffer.from(content) }, { input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer()
  return sharp(screen).resize(804, 1748).png().toBuffer()
}

async function render() {
  const screens = await Promise.all(samples.map(phone))
  const positions = [76, 988, 1900]
  const frame = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2780" height="1900">
    <rect width="2780" height="1900" fill="#e1dfd8"/>
    ${positions.map((x) => `<rect x="${x - 17}" y="59" width="838" height="1782" rx="130" fill="#0e0f10" stroke="#656564" stroke-width="5"/>`).join('')}
  </svg>`)
  const board = await sharp(frame)
    .composite(screens.map((input, i) => ({ input, left: positions[i], top: 76 })))
    .png()
    .toBuffer()
  await sharp(board).resize(1668).png().toFile('docs/lockscreens.png')
}
void render()
