import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import sharp from 'sharp'
import { calendarDate, parseDate } from '../lib/calendar'
import { compose } from '../lib/composition'
import { phones } from '../lib/shortcut'
import { screenEvent } from '../scripts/studies/crt'
import { desktopBlue, editions, macintosh } from '../scripts/studies/macintosh'
import { occasions } from '../scripts/studies/occasions'

function svg(
  date: Date,
  wear: boolean,
  birth: Date | null = null,
  phone = phones[0] as (typeof phones)[number],
) {
  return compose(phone.width, phone.height, macintosh(date, birth, wear ? 'Wear' : 'Classic'), desktopBlue)
}

test('Both CRTs advance across common and leap years and start pristine each January', () => {
  for (const year of [2027, 2028]) {
    const total = year === 2027 ? 365 : 366
    const first = calendarDate(year, 1, 1)
    assert.ok(svg(first, false) === svg(first, true))
    for (let i = 1; i <= total; i++) {
      const date = calendarDate(year, 1, i)
      for (const worn of [true, false]) {
        // The embedded JPEG can contain the letters NaN in valid base64.
        const output = svg(date, worn).replace(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g, '')
        assert.ok(output.includes(i + ' of ' + total + ' days in ' + year))
        const progress = output.match(/x="-86" y="189" width="([^"]+)"/)
        assert.ok(progress)
        assert.equal(Number(progress[1]), (172 * i) / total)
        assert.equal(output.includes('id="case"'), worn && (i - 1) / (total - 1) > 0.72)
        assert.doesNotMatch(output, /NaN|undefined|&(?!(?:amp|quot|lt|gt);)/)
      }
    }
  }
})

test('Wear keeps a fixed surface as the drive fractures and the lower panel swings down', async () => {
  const dates = ['2027-03-10', '2027-07-10', '2027-10-10', '2027-12-30']
  const frames = dates.map((iso) => svg(parseDate(iso)!, true))
  const map = readFileSync('scripts/studies/patina.jpg', 'base64')
  for (const frame of frames) {
    assert.ok(frame.includes('data:image/jpeg;base64,' + map))
    assert.equal(frame.match(/<image /g)?.length, 1)
  }
  assert.ok(!svg(parseDate(dates[3])!, false).includes('<image '))
  assert.ok(svg(parseDate(dates[0])!, true) === frames[0])
  // Sample the seam below the display. The backing should darken as grime builds up.
  const light = await Promise.all(
    frames.map(async (frame) => {
      const region = await sharp(Buffer.from(frame))
        .extract({ left: 490, top: 1368, width: 180, height: 12 })
        .greyscale()
        .raw()
        .toBuffer()
      return region.reduce((sum, value) => sum + value, 0) / region.length
    }),
  )
  assert.ok(
    light.every((v, i) => !i || v < light[i - 1]),
    String(light),
  )
})

test('Handwritten notes rotate together, with personal greetings and separate desk props', () => {
  for (const worn of [false, true]) {
    const noteOn = (iso: string, birth: Date | null = null) =>
      svg(parseDate(iso)!, worn, birth).match(/data-note="([^"]+)"/)?.[1]
    assert.equal(noteOn('2027-01-14'), 'love')
    assert.equal(noteOn('2027-01-15'), 'great')
    assert.equal(noteOn('2027-02-14'), 'love')
    assert.equal(noteOn('2027-12-30'), 'great')
    assert.equal(noteOn('2027-12-30', parseDate('1990-12-30')), 'love')
  }
  const christmas = parseDate('2027-12-25')!
  assert.doesNotMatch(svg(christmas, false), /data-desk=/)
  assert.match(svg(christmas, true), /data-desk="peppermint"/)
  assert.match(svg(christmas, true, parseDate('1990-12-25')), /data-desk="cupcake"/)
  assert.doesNotMatch(svg(christmas, true, parseDate('1990-12-25')), /data-desk="coffee"/)
})

test('Special dates stay legible inside the computer and birthdays take priority', async () => {
  const holiday = parseDate('2027-12-25')!
  assert.deepEqual(screenEvent(holiday, null)?.lines, ['Christmas', '& Hanukkah'])
  assert.deepEqual(screenEvent(holiday, parseDate('1997-12-25'))?.lines, ['Happy 30th', 'Birthday!'])
  assert.deepEqual(screenEvent(parseDate('2027-02-28')!, parseDate('2000-02-29'))?.lines, [
    'Happy 27th',
    'Birthday!',
  ])
  assert.deepEqual(screenEvent(parseDate('2027-11-25')!, null)?.lines, ['Happy', 'Thanksgiving'])
  for (const [, iso] of Object.values(occasions)) {
    if (!iso) continue
    const date = parseDate(iso)!
    const event = screenEvent(date, null)
    assert.ok(event && event.lines.length <= 2, iso)
    await sharp(Buffer.from(svg(date, true)))
      .resize(300)
      .png()
      .toBuffer()
  }
  for (const phone of phones) {
    const { width, height } = phone
    const image = await sharp(Buffer.from(svg(holiday, true, null, phone)))
      .removeAlpha()
      .raw()
      .toBuffer()
    const blank = image.subarray(0, 3)
    for (const band of [
      image.subarray(0, Math.floor(height * 0.28) * width * 3),
      image.subarray(Math.ceil(height * 0.82) * width * 3),
    ])
      assert.ok(band.equals(Buffer.alloc(band.length, blank)))
  }
})

test('Standalone computer preview plays, scrubs and jumps to birthdays and holidays', () => {
  const html = readFileSync('docs/computers.html', 'utf8')
  const script = html.match(/<script>([\s\S]+)<\/script>/)![1]
  const day = { value: '', setAttribute() {}, oninput() {} }
  const jump = { value: '', onchange() {} }
  const birth = { value: '' }
  const calendar = { value: '2027-07-20' }
  const play = { onclick() {}, textContent: '' }
  const count = { checked: false, onchange() {} }
  const details = { checked: true, onchange() {} }
  const note = { value: 'rotate', onchange() {} }
  const fields: Record<string, unknown> = {
    '#day': day,
    '#occasion': jump,
    '#birth': birth,
    '#date': calendar,
    '#play': play,
    '#size': { selectedIndex: 0 },
    '#count': count,
    '#details': details,
    '#note': note,
  }
  let tick = () => {}
  const images = editions.map(() => ({ src: '' }))
  const figures = images.map((img) => ({
    querySelector: (selector: string) => (selector === 'img' ? img : { style: {} }),
  }))
  runInNewContext(script, {
    document: { querySelector: (s: string) => fields[s] ?? {}, querySelectorAll: () => figures },
    window: {
      setTimeout(fn: () => void) {
        tick = fn
        return 1
      },
      clearTimeout() {},
    },
  })
  const image = (index: number) => decodeURIComponent(images[index].src.split(',')[1])
  assert.ok(image(0) === svg(parseDate(calendar.value)!, false))
  assert.ok(image(1) === svg(parseDate(calendar.value)!, true))
  for (const selection of ['great', 'love', 'doodles', 'off']) {
    note.value = selection
    note.onchange()
    for (const i of [0, 1]) {
      if (selection === 'off') assert.doesNotMatch(image(i), /data-note=/)
      else assert.ok(image(i).includes('data-note="' + (selection === 'doodles' ? 'boat' : selection) + '"'))
    }
  }
  assert.match(image(1), /data-desk="coffee"/)
  details.checked = false
  details.onchange()
  assert.doesNotMatch(image(1), /data-desk=/)
  note.value = 'rotate'
  details.checked = true
  note.onchange()
  play.onclick()
  tick()
  assert.equal(calendar.value, '2027-01-02')
  play.onclick()
  assert.equal(play.textContent, 'Resume')
  play.onclick()
  tick()
  assert.equal(calendar.value, '2027-01-03')
  for (let n = 3; n <= 365; n++) tick()
  assert.equal(calendar.value, '2028-01-01')
  assert.equal(play.textContent, 'Play')
  assert.ok(image(1) === image(0))
  play.onclick()
  day.value = '366'
  day.oninput()
  assert.equal(play.textContent, 'Play')
  assert.match(image(1), /Rebooting 2029/)
  jump.value = 'birthday'
  jump.onchange()
  assert.match(image(0), /Happy 36th Birthday!/)
  assert.match(image(1), /data-note="love"/)
  assert.match(image(1), /data-desk="cupcake"/)
  jump.value = 'thanksgiving'
  jump.onchange()
  assert.equal(calendar.value, '2028-11-23')
  count.checked = true
  count.onchange()
  assert.match(image(1), /38 days left in 2028/)
})
