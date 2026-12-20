// Presentation only. Device controls, date and time never enter the wallpaper PNG.
import sharp from 'sharp'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LockControls } from '../lib/lock-controls'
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
const computers: typeof samples = [
  ['classic', 'paper', '2027-01-13'],
  ['wear', 'midnight', '2027-11-14'],
  ['classic', 'retro', '2027-08-12'],
]
const orbits: typeof samples = [
  ['orbit', 'paper', '2027-03-14'],
  ['orbit', 'midnight', '2027-07-20'],
  ['orbit', 'retro', '2027-12-18'],
]
const captions: typeof samples = [
  ['orbit', 'paper', '2027-02-03'],
  ['orbit', 'midnight', '2027-07-20'],
  ['orbit', 'paper', '2027-01-06'],
]
const holidays: typeof samples = [
  ['orbit', 'paper', '2027-08-12'],
  ['orbit', 'midnight', '2027-11-25'],
  ['orbit', 'paper', '2027-02-14'],
  ['orbit', 'midnight', '2026-12-25'],
]
const treats: typeof samples = [
  ['orbit', 'paper', '2028-02-29'],
  ['orbit', 'midnight', '2027-06-04'],
  ['orbit', 'paper', '2027-12-11'],
  ['orbit', 'midnight', '2027-10-31'],
]
async function phone([layout, theme, date]: (typeof samples)[number], birthday: boolean, notes: boolean) {
  const url = new URL('/api/' + layout, 'https://example.org')
  url.search = new URLSearchParams({
    ...(notes ? { notes: '1' } : {}),
    width: '1206',
    height: '2622',
    date,
    theme,
    birthdate: birthday ? '1992-08-12' : '',
  }).toString()
  const response = await wallpaper(new Request(url), layout)
  const bytes = Buffer.from(await response.arrayBuffer())
  const ink = ['paper', 'retro'].includes(theme) ? '#2d2d2d' : '#fff9f0'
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
    ${renderToStaticMarkup(createElement(LockControls, { ink }))}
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

async function render(name: string, examples: typeof samples) {
  const screens = await Promise.all(
    examples.map((sample) =>
      phone(
        sample,
        examples === samples || sample[2] === '2027-08-12',
        examples === captions || examples === holidays || examples === treats,
      ),
    ),
  )
  const positions = examples.map((_, i) => 76 + i * 912)
  const frame =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${positions.length * 912 + 44}" height="1900">
    <rect width="${positions.length * 912 + 44}" height="1900" fill="#e1dfd8"/>
    ${positions.map((x) => `<rect x="${x - 17}" y="59" width="838" height="1782" rx="130" fill="#0e0f10" stroke="#656564" stroke-width="5"/>`).join('')}
  </svg>`)
  const board = await sharp(frame)
    .composite(screens.map((input, i) => ({ input, left: positions[i], top: 76 })))
    .png()
    .toBuffer()
  await sharp(board)
    .resize(Math.round((positions.length * 912 + 44) * 0.6))
    .png()
    .toFile('docs/' + name + '.png')
}
if (process.argv.includes('--computers')) void render('computer-facts', computers)
else
  void render('lockscreens', samples)
    .then(() => render('orbit', orbits))
    .then(() => render('orbit-notes', captions))
    .then(() => render('orbit-holidays', holidays))
    .then(() => render('orbit-treats', treats))
