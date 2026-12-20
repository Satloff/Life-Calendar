import sharp from 'sharp'
import { wallpaper } from '../lib/wallpaper'
import { type Layout } from '../lib/constants'
import { type ThemeName } from '../lib/themes'
import { writeFileSync } from 'node:fs'
import { calendarDate } from '../lib/calendar'
import { dailyNote, noteTitle } from '../lib/events'

// Generate the README directly from representative PNGs, without a server.
const examples: [Layout, ThemeName, string][] = [
  ['days', 'amber', '2027-05-29'],
  ['months', 'midnight', '2027-07-20'],
  ['quarters', 'retro', '2027-10-31'],
  ['orbit', 'paper', '2027-09-05'],
  ['life', 'rose', '2027-08-12'],
  ['classic', 'paper', '2027-01-13'],
  ['wear', 'midnight', '2027-11-14'],
]
async function preview() {
  const width = 400,
    height = 870,
    margin = 12
  const images = await Promise.all(
    examples.map(async ([layout, theme, date], i) => {
      const url = new URL('/api/' + layout, 'https://example.org')
      url.search = new URLSearchParams({
        theme,
        date,
        birthdate: '1992-08-12',
        width: '1206',
        height: '2622',
      }).toString()
      const image = await wallpaper(new Request(url), layout)
      const input = await sharp(Buffer.from(await image.arrayBuffer()))
        .resize(width, height)
        .png()
        .toBuffer()
      return { input, left: i * (width + margin), top: 0 }
    }),
  )
  await sharp({
    create: {
      width: examples.length * (width + margin) - margin,
      height,
      channels: 3,
      background: '#e2e0da',
    },
  })
    .composite(images)
    .png()
    .toFile('docs/wallpapers.png')
}
void preview()

// Keep a reviewable calendar of the actual messages, including date collisions.

const year = 2027
const month = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long' })
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short' })
const lines = [
  '# ' + year + ' daily calendar',
  '',
  'These are the daily calendar entries. Classic and Wear can show a separate fact beneath a greeting. A personal birthday or milestone can change the message for that date. The last column lists the Orbit center illustration on celebration days and the small icon on other dates. Unmarked dates rotate through seven small illustrations.',
  '',
]
for (let d = calendarDate(year, 1, 1); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
  if (d.getUTCDate() === 1)
    lines.push('## ' + month.format(d), '', '| Date | Message | Art |', '| --- | --- | --- |')
  const note = dailyNote(d, null)
  const title = noteTitle(note)
  const message = title ? '**' + title + '** ' + note.text : note.text
  lines.push(
    '| ' +
      weekday.format(d) +
      ' ' +
      d.getUTCDate() +
      ' | ' +
      message +
      ' | ' +
      (note.celebration ? '**' + note.celebration.kind + '**' : (note.icon ?? '')) +
      ' |',
  )
  if (calendarDate(year, d.getUTCMonth() + 1, d.getUTCDate() + 1).getUTCDate() === 1) lines.push('')
}
writeFileSync('docs/' + year + '.md', lines.join('\n'))
