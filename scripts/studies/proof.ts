// Presentation only. Device controls, date and time never enter the wallpaper PNG.
import sharp from 'sharp'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LockControls } from '../../lib/lock-controls'
import { readFileSync } from 'node:fs'
import { parse } from '@shuding/opentype.js'

import { compose, place } from '../../lib/composition'
import { themes } from '../../lib/themes'
import { illustration, studies } from './art'
import { collection } from './collection'
import { groups } from './catalog'
import { latest } from './mix'
import { objects } from './objects'
import { render, studyPalette, type Study } from './study'
import { calendarDate } from '../../lib/calendar'

const clockFont = parse(
  Uint8Array.from(readFileSync(process.argv.slice(2).find((arg) => !arg.startsWith('--')) || 'public/fonts/DepartureMono-Regular.otf')).buffer,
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
const defaultDate = calendarDate(2027, 7, 20)
const dateLabel = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})
function sample(i: number, column: number, recent?: Study[], date = defaultDate) {
  const label = dateLabel.format(date)
  const c = recent && !Object.values(groups).includes(recent) ? studyPalette(column) : themes.paper
  const device = renderToStaticMarkup(createElement(LockControls, { ink: c.done }))
  const x = 202 + column * 454
  return `<g transform="translate(${x + 22},26)">
    <rect x="-206" y="-5" width="412" height="884" rx="60" fill="#141412" stroke="#77736d" stroke-width="2"/>
    <rect x="-201" width="402" height="874" rx="56" fill="${c.bg}"/>
    <rect x="-60" y="15" width="120" height="36" rx="18" fill="#070706"/>
    ${type(label, 0, 101, 20, c.done, -0.5)}
    ${type('9:41', 0, 193, 114, c.done, -6)}
    <g transform="translate(-201 0)">${place(
      402,
      874,
      recent
        ? render(recent[i], date, c)
        : illustration(i, date, c, (text, x, y, size, ink, align) => {
            const width = clockFont.getAdvanceWidth(text, size) - 1.2 * (text.length - 1)
            return type(text, x + ((align === 'start' ? 1 : -1) * width) / 2, y, size, ink, -1.2)
          }),
    )}</g>
    <svg x="-201" y="0" width="402" height="874">${device}</svg>
    ${type(recent ? recent[i].name : studies[i][0], 0, 929, 24, themes.paper.done, -0.6)}
  </g>`
}
async function matchesBirthday() {
  const matches = groups.Favorites.find((item) => item.name === 'Matches')!
  const birth = calendarDate(1992, 8, 12)
  const panels = []
  for (const day of [11, 12, 13]) {
    const art = render(matches, calendarDate(2027, 8, day), themes.paper, true, birth)
    const image = sharp(Buffer.from(compose(1206, 2622, art, themes.paper.bg)))
    if (day === 12) await image.clone().png().toFile('docs/Matches.png')
    const input = await image.extract({ left: 0, top: 825, width: 1206, height: 1380 }).resize(402).png().toBuffer()
    panels.push({ input, left: panels.length * 405, top: 0 })
  }
  await sharp({ create: { width: 1212, height: 460, channels: 3, background: '#dedcd5' } })
    .composite(panels)
    .png()
    .toFile('docs/matches-birthday.png')
}

async function proof() {
  await matchesBirthday()
  const quarter = groups.Calendars.find((item) => item.name === 'Quarters')!
  const examples = [quarter, quarter, quarter]
  const boards: [string, number[], Study[]?, Date[]?][] = [
    ['footer', [0, 1, 2], [quarter, groups.Favorites[1], groups.Favorites[4]]],
    ['quarters', [0, 1, 2], examples, [calendarDate(2027, 1, 1), defaultDate, calendarDate(2027, 11, 25)]],
    ['calendars', [0, 1, 2, 3, 4], groups.Calendars],
    ['originals', [0, 1, 2, 3, 4], groups.Originals],
    ['compare-1', [0, 1, 2, 3], latest],
    ['compare-2', [4, 5, 6, 7], latest],
    ['favorites', [0, 1, 2, 3, 4], groups.Favorites],
    ['eight-1', [0, 1, 2, 3], objects],
    ['eight-2', [4, 5, 6, 7], objects],
    ['four', collection.map((_, i) => i), collection],
    ['concepts-1', [0, 1, 2]],
    ['concepts-2', [3, 4, 5]],
    ['bloom-hourglass', [4, 5]],
  ]
  for (const [name, indexes, recent, dates] of boards) {
    const width = indexes.length * 454 - 6
    const svg = `<svg width="${width * 2}" height="1960" viewBox="0 0 ${width} 980" xmlns="http://www.w3.org/2000/svg"><rect width="${width}" height="980" fill="#dedcd5"/>${indexes.map((i, column) => sample(i, column, recent, dates?.[column])).join('')}</svg>`
    await sharp(Buffer.from(svg))
      .resize(Math.round(width * 1.25))
      .png()
      .toFile('docs/' + name + '.png')
  }
}
if (process.argv[2] === '--matches') void matchesBirthday()
else void proof()
