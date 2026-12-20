import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import sharp from 'sharp'
import { calendarDate, parseDate } from '../lib/calendar'
import { compose } from '../lib/composition'
import { phones } from '../lib/shortcut'
import { changingNote } from '../lib/computer/desk'
import { screenEvent } from '../lib/computer/crt'
import { desktopBlue, editions, macintosh } from '../lib/computer/macintosh'
import { cropSquare } from '../scripts/studies/photo'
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
        assert.equal(output.match(/aria-label="Pink rubber duck"/g)?.length, 1)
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
  const map = readFileSync('lib/computer/patina.jpg', 'base64')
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

test('Changing messages keeps a stable daily mix through leap days, birthdays and New Year', () => {
  for (const birth of [
    null,
    ...['01-01', '02-13', '02-14', '02-15', '02-29', '12-31'].map((md) => parseDate('2000-' + md)),
  ]) {
    const start = calendarDate(2026, 12, 31)
    let previous = changingNote(start, birth)
    const seen = new Set<string>()
    for (let i = 1; i <= 732; i++) {
      const date = calendarDate(2027, 1, i)
      const current = changingNote(date, birth)
      assert.notEqual(current, previous, date.toISOString())
      seen.add(current)
      previous = current
    }
    assert.equal(seen.size, 11)
  }
  for (const day of [13, 15]) {
    const birth = calendarDate(2000, 2, day)
    assert.equal(changingNote(calendarDate(2027, 2, day), birth), 'love')
    assert.equal(changingNote(calendarDate(2027, 2, 14), birth), 'heart')
  }
})

test('Handwritten notes rotate together, with personal greetings and separate desk props', () => {
  for (const worn of [false, true]) {
    const noteOn = (iso: string, birth: Date | null = null) =>
      svg(parseDate(iso)!, worn, birth).match(/data-note="([^"]+)"/)?.[1]
    assert.deepEqual(
      [13, 14, 15, 16].map((day) => noteOn('2027-07-' + day)),
      ['boat', 'great', 'love', 'star'],
    )
    assert.equal(noteOn('2027-02-14'), 'love')
    assert.equal(noteOn('2027-12-30'), 'cat')
    assert.equal(noteOn('2027-12-30', parseDate('1990-12-30')), 'love')
  }
  const christmas = parseDate('2027-12-25')!
  assert.doesNotMatch(svg(christmas, false), /data-desk=/)
  assert.match(svg(christmas, true), /data-desk="peppermint"/)
  assert.match(svg(christmas, true, parseDate('1990-12-25')), /data-desk="cupcake"/)
  assert.doesNotMatch(svg(christmas, true, parseDate('1990-12-25')), /data-desk="tea"/)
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

function openGallery(controls: Record<string, unknown> = {}, globals: Record<string, unknown> = {}) {
  const html = readFileSync('docs/computers.html', 'utf8')
  const script = html.match(/<script>([\s\S]+)<\/script>/)![1]
  const day = { value: '', setAttribute() {}, oninput() {} }
  const jump = { value: '', onchange() {} }
  const birth = { value: '' }
  const calendar = { value: '2027-07-20' }
  const play = { onclick() {}, textContent: '' }
  const count = { checked: false, onchange() {} }
  const details = { checked: true, onchange() {} }
  const facts = { checked: false, onchange() {} }
  const theme = { value: 'mac-blue', onchange() {} }
  const color = { value: '', oninput() {} }
  const reset = { onclick() {} }
  const note = { value: 'rotate', onchange() {} }
  const fields: Record<string, unknown> = {
    ...controls,
    '#day': day,
    '#notes': facts,
    '#theme': theme,
    '#color': color,
    '#reset': reset,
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
    ...globals,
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
  return {
    day,
    jump,
    calendar,
    play,
    count,
    details,
    note,
    image,
    facts,
    color,
    theme,
    reset,
    tick: () => tick(),
  }
}

test('Standalone computer preview plays, scrubs and jumps to birthdays and holidays', () => {
  const { day, jump, calendar, play, count, details, note, image, tick } = openGallery()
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
  assert.ok(image(1).includes('data-desk="tea"') && image(1).includes('aria-label="Tea bag"'))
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

test('Square crops stay inside portrait and landscape photos at every edge', () => {
  assert.deepEqual(cropSquare(400, 800, 1), { left: 0, top: 200, side: 400 })
  assert.deepEqual(cropSquare(800, 400, 1), { left: 200, top: 0, side: 400 })
  assert.deepEqual(cropSquare(800, 400, 2, -200, 550), { left: 0, top: 200, side: 200 })
  assert.deepEqual(cropSquare(400, 800, 4, 600, -100), { left: 300, top: 0, side: 100 })
})

test('Both wallpapers keep the cropped photo through date changes until removed', async () => {
  const jpeg =
    'data:image/jpeg;base64,' +
    (
      await sharp({
        create: { width: 32, height: 32, channels: 3, background: '#00fa91' },
      })
        .jpeg()
        .toBuffer()
    ).toString('base64')
  const file = { files: [{ name: 'test-image.jpg', type: 'image/jpeg' }], async onchange() {} }
  const frame = {
    showModal() {},
    close() {
      this.onclose()
    },
    onclose() {},
  }
  const zoom = { value: '1', oninput() {} }
  const use = { onclick() {} },
    remove = { onclick() {} },
    recrop = { onclick() {} },
    cancel = { onclick() {} }
  let region: number[] = []
  const crop = {
    width: 448,
    height: 448,
    clientWidth: 224,
    clientHeight: 224,
    focus() {},
    setPointerCapture() {},
    onpointerdown(_event: unknown) {},
    onpointermove(_event: unknown) {},
    getContext: () => ({
      fillRect() {},
      clearRect() {},
      drawImage(_image: unknown, ...args: number[]) {
        region = args.slice(0, 4)
      },
    }),
    toDataURL(type: string) {
      assert.equal(type, 'image/jpeg')
      return jpeg
    },
  }
  let released = false
  const { image, day } = openGallery(
    {
      '#photo': file,
      '#frame': frame,
      '#crop': crop,
      '#zoom': zoom,
      '#use': use,
      '#remove': remove,
      '#recrop': recrop,
      '#cancel': cancel,
    },
    {
      Image: class {
        naturalWidth = 800
        naturalHeight = 400
        async decode() {}
      },
      URL: {
        createObjectURL: () => 'blob:local',
        revokeObjectURL() {
          released = true
        },
      },
    },
  )
  await file.onchange()
  assert.ok(released)
  assert.deepEqual(region, [200, 0, 400, 400])
  zoom.value = '2'
  zoom.oninput()
  crop.onpointerdown({ isPrimary: true, pointerId: 1, clientX: 112, clientY: 112 })
  crop.onpointermove({ pointerId: 1, clientX: 168, clientY: 56 })
  assert.deepEqual(region, [250, 150, 200, 200])
  use.onclick()
  recrop.onclick()
  assert.deepEqual(region, [250, 150, 200, 200])
  zoom.value = '1'
  zoom.oninput()
  cancel.onclick()
  recrop.onclick()
  assert.deepEqual(region, [250, 150, 200, 200])
  cancel.onclick()
  day.value = '360'
  day.oninput()
  for (const i of [0, 1]) {
    const art = image(i)
    assert.ok(art.includes(jpeg) && !art.includes('test-image.jpg'))
    // The green photo is visible at its center, but the case covers its lower right corner.
    const pixels = await sharp(Buffer.from(art))
      .extract({ left: 318, top: 941, width: 65, height: 57 })
      .removeAlpha()
      .raw()
      .toBuffer()
    const isPhoto = ([r, g, b]: Buffer) => r < 30 && g > 220 && b > 110
    assert.ok(isPhoto(pixels))
    assert.ok(!isPhoto(pixels.subarray(-3)))
  }
  remove.onclick()
  for (const i of [0, 1]) assert.ok(!image(i).includes('Instant photo') && !image(i).includes(jpeg))
  remove.onclick()
  for (const i of [0, 1]) assert.ok(image(i).includes('id="evening"') && !image(i).includes(jpeg))
})

test('The contact shadow follows the lower edge even when desk accessories are hidden', async () => {
  const date = parseDate('2027-12-30')!
  for (const edition of editions) {
    const art = macintosh(date, null, edition, { details: false, choice: 'off', photo: 'off' })
    const wallpaper = compose(1206, 2622, art, desktopBlue)
    // Sample a vertical strip below the base or the fallen panel, away from the corners.
    const strip = edition === 'Classic' ? { left: 603, top: 1650 } : { left: 645, top: 1760 }
    const pixels = await sharp(Buffer.from(wallpaper))
      .extract({ ...strip, width: 1, height: 40 })
      .removeAlpha()
      .raw()
      .toBuffer()
    const blue = (row: number) => pixels[row * 3 + 2]
    assert.ok(blue(0) < blue(9) && blue(9) < blue(39), edition)
    assert.equal('#' + pixels.subarray(-3).toString('hex'), desktopBlue)
  }
})

test('The entire top left rim remains intact in front of the Polaroid', async () => {
  for (const edition of editions) {
    const corner = (photo: 'off' | 'sample') => {
      const art = macintosh(parseDate('2027-12-30')!, null, edition, { photo })
      return sharp(Buffer.from(compose(1206, 2622, art, desktopBlue)))
        .extract({ left: 344, top: 995, width: 30, height: 60 })
        .raw()
        .toBuffer()
    }
    assert.ok((await corner('off')).equals(await corner('sample')))
  }
})

test('Computer gallery switches palettes, custom colors and daily facts independently', () => {
  const { facts, color, theme, reset, image, day } = openGallery()
  facts.checked = true
  facts.onchange()
  theme.value = 'midnight'
  theme.onchange()
  assert.ok(image(0).includes('fill="#1a1a1a"'))
  color.value = '#f8f4dd'
  color.oninput()
  for (const i of [0, 1]) {
    assert.ok(image(i).includes('data-caption="daily"'))
    assert.ok(image(i).includes('fill="#f8f4dd"'))
    assert.ok(image(i).includes('fill="#10151a"'))
  }
  day.value = '13'
  day.oninput()
  assert.ok(image(1).includes('aria-label="Tea bag"'))
  reset.onclick()
  assert.ok(image(1).includes('fill="#1a1a1a"'))
  facts.checked = false
  facts.onchange()
  assert.ok(!image(1).includes('data-caption'))
})
