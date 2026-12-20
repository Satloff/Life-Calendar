import { GET as classic } from '../app/api/classic/route'
import { GET as wear } from '../app/api/wear/route'
import { dial, dialTicks } from '../lib/dial'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { GET as days } from '../app/api/days/route'
import { GET as months } from '../app/api/months/route'
import { GET as quarters } from '../app/api/quarters/route'
import { GET as life } from '../app/api/life/route'
import { GET as orbit } from '../app/api/orbit/route'
import { GET as docs } from '../app/api/route'
import { isPublic } from '../lib/background'
import { grid, lifeRows } from '../lib/grid'
import { themes } from '../lib/themes'
import { layouts, isComputer } from '../lib/constants'
import { phones, shortcutPath } from '../lib/shortcut'
import { birthday, daysBetween, lifeProgress, calendarDate, yearProgress } from '../lib/calendar'
import { dailyNote } from '../lib/events'
import { caption, captionLayout } from '../lib/caption'

const handlers = { days, months, quarters, life, orbit, classic, wear }
const origin = 'https://life-cal-theo.vercel.app'
async function render(path: string, width: number, height: number) {
  const route = path.split('?')[0].split('/').pop() as keyof typeof handlers
  const res = await handlers[route](new Request(origin + path))
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), 'image/png')
  assert.match(res.headers.get('cache-control')!, /no-store/)
  const data = Buffer.from(await res.arrayBuffer())
  const meta = await sharp(data).metadata()
  assert.deepEqual([meta.format, meta.width, meta.height], ['png', width, height], path)
  return data
}

test('legacy docs, sample URLs, cache busters and omitted parameters', async () => {
  const api = await (await docs()).json()
  assert.deepEqual(
    Object.keys(api.endpoints),
    layouts.map((l) => '/api/' + l),
  )
  assert.deepEqual(api.parameters.theme.options, [...Object.keys(themes), 'random'])
  for (const l of layouts) {
    await render('/api/' + l, 1179, 2556)
    await render(api.endpoints['/api/' + l].example, 1206, 2622)
  }
  await render('/api/days?width=400&height=870&theme=sage&date=2025-11-27&_t=100', 400, 870)
})

// In the lower band, allow only the small line centered between the controls.
// Check the real PNG against the button edges and home indicator at 110% zoom.
function checkControlArea(pixels: Buffer, width: number, height: number, top: number, footer: boolean) {
  const band = pixels.subarray(top * width * 3)
  const background = Buffer.alloc(band.length, pixels.subarray(0, 3))
  if (!footer) return assert.ok(band.equals(background))
  let minX = width,
    maxX = -1,
    minY = height,
    maxY = -1
  for (let offset = 0; offset < band.length; offset += 3) {
    if (
      band[offset] === background[offset] &&
      band[offset + 1] === background[offset + 1] &&
      band[offset + 2] === background[offset + 2]
    )
      continue
    const index = offset / 3
    const x = index % width
    const y = top + Math.floor(index / width)
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minY = Math.min(minY, y)
    maxY = Math.max(maxY, y)
  }
  assert.ok(maxX >= 0, 'Missing progress line')
  const cx = ((maxX + minX + 1) * 201) / width
  const cy = ((maxY + minY + 1) * 437) / height
  assert.ok(Math.abs(cx - 201) < 2 && Math.abs(cy - 795) < 3, 'Progress line is off center')
  const zoom = 1.1
  assert.ok(((minX * 402) / width - 201) * zoom + 201 >= 104 + 16)
  assert.ok((((maxX + 1) * 402) / width - 201) * zoom + 201 <= 298 - 16)
  assert.ok((minY * 874) / height >= 778)
  assert.ok((((maxY + 1) * 874) / height - 437) * zoom + 437 <= 859 - 20)
}

test('all historical phone dimensions, all layouts and all theme options', async () => {
  const sizes = [
    [1320, 2868],
    [1206, 2622],
    [1290, 2796],
    [1179, 2556],
    [1284, 2778],
    [1170, 2532],
    [1080, 2340],
  ]
  for (const layout of layouts) {
    for (const [w, h] of sizes)
      for (const theme of [...Object.keys(themes), 'random']) {
        const png = await render(
          '/api/' +
            layout +
            '?width=' +
            w +
            '&height=' +
            h +
            '&theme=' +
            theme +
            '&date=2028-02-29&birthdate=1996-02-29',
          w,
          h,
        )
        const pixels = await sharp(png).removeAlpha().raw().toBuffer()
        const base = pixels.subarray(0, 3)
        const row = Buffer.alloc(w * 3, base)
        const start = Math.floor(h * 0.28) - 1
        const end = Math.ceil(h * 0.82)
        assert.ok(pixels.subarray(0, start * w * 3).equals(Buffer.alloc(start * w * 3, row)))
        checkControlArea(pixels, w, h, end, layout === 'quarters' || isComputer(layout))
        assert.ok(
          !pixels.subarray(start * w * 3, end * w * 3).equals(Buffer.alloc((end - start) * w * 3, row)),
        )
        if (theme !== 'random')
          assert.equal('#' + base.toString('hex'), themes[theme as keyof typeof themes].bg)
      }
  }
})

test('Visible icons align with headings and facts keep consistent line spacing', async () => {
  // Isolate the painted pixels. Some stamps have empty edge rows and some titles have descenders.
  const colors = { ...themes.paper, heading: '#ff0000', now: '#00ff00', done: '#0000ff' }
  for (const date of ['01-06', '06-11', '07-18', '08-04', '09-13', '10-17']) {
    const note = dailyNote(new Date('2027-' + date), null)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="220" viewBox="-400 980 800 220">
      ${caption(0, colors, note)}
    </svg>`
    const pixels = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()
    const title = new Set<number>()
    const icon = new Set<number>()
    const blue = new Set<number>()
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 128) continue
      const y = Math.floor(i / (4 * 800))
      if (pixels[i]) title.add(y)
      else if (pixels[i + 1]) icon.add(y)
      else blue.add(y)
    }
    // Two-color icons share their primary color with the text.
    const body = new Set<number>()
    const cutoff = Math.max(...title) + 10
    for (const y of blue) (y < cutoff ? icon : body).add(y)
    const center = (rows: Set<number>) => (Math.min(...rows) + Math.max(...rows)) / 2
    assert.ok(Math.abs(center(title) - center(icon)) <= 1, date)
    const gap = Math.min(...body) - Math.max(...title) - 1
    assert.ok(gap >= 18 && gap <= 26, date + ' gap ' + gap)
    const starts = [...body].filter((y) => !body.has(y - 1))
    assert.equal(starts.length, captionLayout(note).lines.length, date)
    for (let i = 1; i < starts.length; i++) {
      assert.ok(Math.abs(starts[i] - starts[i - 1] - 46) <= 2, date)
    }
  }
})

test('two-line notes clear both lock screen controls with 10% centered zoom', async () => {
  // Both buttons begin at y=766 in the 874 point preview. Require 12 points of space.
  const zoom = 1.1
  const limit = 0.5 + ((766 - 12) / 874 - 0.5) / zoom
  for (const layout of layouts) {
    for (const { width, height } of phones) {
      const path = `/api/${layout}?width=${width}&height=${height}&date=2027-05-29&notes=1`
      const png = await render(path, width, height)
      const top = Math.floor(height * limit)
      const pixels = await sharp(png).removeAlpha().raw().toBuffer()
      checkControlArea(pixels, width, height, top, layout === 'quarters' || isComputer(layout))
    }
  }
})

test('broken, unsupported or private backgrounds fall back to a normal PNG', async () => {
  for (const ip of ['127.0.0.1', '::1', '::ffff:192.168.1.1', '169.254.169.254', '10.0.0.1', 'fc00::1'])
    assert.equal(isPublic(ip), false)
  assert.ok(isPublic('8.8.8.8'))
  const url = '/api/days?width=320&height=690&date=2027-02-03'
  const plain = await render(url, 320, 690)
  for (const bg of ['bad url', 'file:///photo', 'data:image/png;base64,broken', 'http://127.0.0.1/example']) {
    assert.ok((await render(url + '&bg=' + encodeURIComponent(bg), 320, 690)).equals(plain))
  }
  const image = await sharp({ create: { width: 2, height: 3, channels: 3, background: '#ffffff' } })
    .png()
    .toBuffer()
  const withImage = await render(
    url + '&bg=' + encodeURIComponent('data:image/png;base64,' + image.toString('base64')),
    320,
    690,
  )
  assert.ok(!withImage.equals(plain))
})

test('preview dates never get copied, including in a nested photo URL', () => {
  const bg = 'https://example.org/img?date=2022-01-01&other=two+words'
  for (const phone of phones) {
    const u = new URL(shortcutPath('life', phone, 'midnight', '1990-04-02', bg, 'Asia/Tokyo'), origin)
    assert.equal(u.searchParams.has('date'), false)
    assert.equal(u.searchParams.get('tz'), 'Asia/Tokyo')
    assert.equal(u.searchParams.get('bg'), bg)
  }
})

test('Sunday aligned grids cover every date once, including six-row months', () => {
  for (let year = 2000; year < 2400; year++)
    for (const layout of ['months', 'quarters'] as const) {
      const { total } = yearProgress(calendarDate(year, 1, 1))
      const { panels, rows } = grid(layout, year)
      let next = 0
      for (const p of panels) {
        assert.equal(p.first, next)
        assert.equal(p.offset, calendarDate(year, 1, next + 1).getUTCDay())
        assert.ok(p.offset + p.count <= rows * 7)
        next += p.count
      }
      assert.equal(next, total)
    }
})

test('no repeat notes within a year, including the next ten years', () => {
  for (let y = 2026; y <= 2036; y++) {
    const notes = new Set()
    for (let d = calendarDate(y, 1, 1); d.getUTCFullYear() === y; d.setUTCDate(d.getUTCDate() + 1)) {
      const { text } = dailyNote(d, null)
      assert.ok(!notes.has(text), d.toISOString() + ' ' + text)
      notes.add(text)
    }
  }
})

test('public photo downloads keep a valid image and recheck redirect targets', async (t) => {
  const { default: https } = await import('node:https')
  const { Readable } = await import('node:stream')
  const { EventEmitter } = await import('node:events')
  const image = await sharp({ create: { width: 4, height: 3, channels: 3, background: '#ffffff' } })
    .png()
    .toBuffer()
  const requests: string[] = []
  const get = (
    url: URL,
    options: import('node:https').RequestOptions,
    resolve: (res: import('node:stream').Readable) => void,
  ) => {
    requests.push(url.href)
    assert.equal(options.family, 4)
    const redirect = url.pathname === '/redirect'
    resolve(
      Object.assign(Readable.from([image]), {
        statusCode: redirect ? 302 : 200,
        headers: redirect ? { location: 'https://127.0.0.1/private' } : {},
      }),
    )
    return new EventEmitter()
  }
  t.mock.method(https, 'get', get)
  const url = '/api/months?width=400&height=870&date=2027-09-05'
  const plain = await render(url, 400, 870)
  const photo = await render(url + '&bg=https://8.8.8.8/photo', 400, 870)
  assert.ok(!photo.equals(plain))
  assert.ok((await render(url + '&bg=https://8.8.8.8/redirect', 400, 870)).equals(plain))
  assert.deepEqual(requests, ['https://8.8.8.8/photo', 'https://8.8.8.8/redirect'])
})

test('each dial tick belongs to exactly one day and its calendar month', () => {
  for (const y of [1900, 2000, 2027, 2028, 2100]) {
    const ticks = dialTicks(y)
    assert.equal(ticks.length, yearProgress(calendarDate(y, 1, 1)).total)
    for (const [i, tick] of ticks.entries()) {
      assert.equal(i, tick.index)
      assert.equal(Math.floor(tick.angle / 30), calendarDate(y, 1, i + 1).getUTCMonth())
      assert.ok(i === 0 || tick.angle > ticks[i - 1].angle)
    }
  }
})

test('life bands group all weeks by age with no cumulative drift', () => {
  for (const birth of [calendarDate(1990, 1, 1), calendarDate(2000, 2, 29), calendarDate(2027, 12, 31)]) {
    const rows = lifeRows(birth)
    assert.equal(rows.length, 90)
    let next = 0
    for (const entry of rows) {
      assert.equal(entry.first, next)
      assert.ok([52, 53].includes(entry.count))
      const firstDay = calendarDate(
        birth.getUTCFullYear(),
        birth.getUTCMonth() + 1,
        birth.getUTCDate() + 7 * next,
      )
      const start = birthday(birth, birth.getUTCFullYear() + entry.age)!
      assert.ok(daysBetween(start, firstDay) >= 0 && daysBetween(start, firstDay) < 7)
      next += entry.count
    }
    assert.equal(next, lifeProgress(birth, birth).cells)
  }
})

test('Orbit labels, markers and tick counts follow the calendar through year end', () => {
  for (const year of [2027, 2028]) {
    const n = year === 2027 ? 365 : 366
    for (const ordinal of [1, 59, 60, n - 1, n]) {
      const date = calendarDate(year, 1, ordinal)
      const svg = dial(date, themes.paper)
      const left = n - ordinal
      const description =
        left === 0 ? year + ' Year complete' : left + (left === 1 ? ' day' : ' days') + ' left in ' + year
      assert.ok(svg.includes('aria-label="' + description + '"'))
      const marks = [...svg.matchAll(/<path stroke="[^"]+" stroke-width="[^"]+" d="([^"]*)"/g)]
      assert.deepEqual(
        marks.map((m) => m[1].split('M').length - 1),
        [n - ordinal, ordinal - 1, 1],
      )
      assert.equal((svg.match(/<circle /g) || []).length, 1)
      assert.doesNotMatch(svg, /NaN|undefined/)
      assert.equal((dial(date, themes.paper, ordinal - 1).match(/<circle /g) || []).length, 1)
      assert.equal((dial(date, themes.paper, ordinal % n).match(/<circle /g) || []).length, 2)
    }
  }
})

test('The illustrated note is an Orbit option and leaves legacy links unchanged', async () => {
  const phone = phones[0]
  for (const layout of layouts) {
    const path = (notes: boolean) => shortcutPath(layout, phone, 'paper', '', '', 'UTC', notes)
    if (isComputer(layout)) {
      assert.equal(new URL(path(false), origin).searchParams.get('notes'), '0')
      assert.ok(!new URL(path(true), origin).searchParams.has('notes'))
      continue
    }
    if (layout !== 'orbit') {
      assert.equal(path(true), path(false))
      continue
    }
    assert.equal(path(false), '/api/orbit?width=1206&height=2622&theme=paper&tz=UTC')
    assert.equal(new URL(path(true), origin).searchParams.get('notes'), '1')
    const sample = (notes: boolean) => render(path(notes) + '&date=2027-07-20', phone.width, phone.height)
    const hasCaption = async (png: Buffer) => {
      const band = await sharp(png)
        .extract({ left: 0, top: Math.ceil(phone.height * 0.762), width: phone.width, height: 132 })
        .removeAlpha()
        .raw()
        .toBuffer()
      return !band.equals(Buffer.alloc(band.length, band.subarray(0, 3)))
    }
    assert.equal(await hasCaption(await sample(false)), false)
    assert.equal(await hasCaption(await sample(true)), true)
  }
})

test('Computer URLs keep custom paint, optional facts and photos confined to the print', async () => {
  const phone = phones[0]
  const source = await sharp({ create: { width: 28, height: 38, channels: 3, background: '#00fc22' } })
    .png()
    .toBuffer()
  const photo = 'data:image/png;base64,' + source.toString('base64')
  const query = (layout: (typeof layouts)[number], facts: boolean) =>
    shortcutPath(layout, phone, 'paper', '', photo, 'America/Denver', facts, '#224477') + '&date=2027-07-20'
  for (const layout of ['classic', 'wear'] as const) {
    const read = async (facts: boolean) => {
      const png = await render(query(layout, facts), phone.width, phone.height)
      const pixels = await sharp(png).removeAlpha().raw().toBuffer()
      assert.equal(pixels.subarray(0, 3).toString('hex'), '224477')
      const point = ((facts ? 880 : 940) * phone.width + 330) * 3
      assert.ok(pixels[point + 1] > 220 && pixels[point] < 30)
      const band = pixels.subarray(2000 * phone.width * 3, 2145 * phone.width * 3)
      assert.equal(!band.equals(Buffer.alloc(band.length, pixels.subarray(0, 3))), facts)
    }
    await read(true)
    await read(false)
  }
  assert.ok(!new URL(query('orbit', true), origin).searchParams.has('color'))
  const bad = await render('/api/classic?theme=paper&color=ffffff00&bg=broken', 1179, 2556)
  const pixel = await sharp(bad)
    .extract({ left: 0, top: 0, width: 1, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer()
  assert.equal('#' + pixel.toString('hex'), themes.paper.bg)
})
