import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { calendarDate, parseDate } from '../lib/calendar'
import { compose, type Artwork } from '../lib/composition'
import { orbit } from '../lib/orbit'
import { themes } from '../lib/themes'
import { catalog, groups } from '../lib/designs/catalog'
import { render } from '../lib/designs/study'

const page = readFileSync('docs/compare.html', 'utf8')

test('Every layout has one phone and belongs to one filter', () => {
  assert.match(page, /<option value="" selected>All 11 designs<\/option>/)
  assert.equal(catalog.length, 11)
  assert.deepEqual(
    groups.Computers.map((item) => item.name),
    ["Theo's Desk"],
  )
  const names = catalog.map((item) => item.name)
  assert.deepEqual(names.slice(0, 4), ['Days', 'Months', 'Life', 'Orbit'])
  assert.deepEqual(
    groups.Favorites.map((item) => item.name),
    ['Switchback', 'Portico', 'Cassette', 'Matches', 'Gondola'],
  )
  assert.equal(new Set(names).size, names.length)
  assert.deepEqual(
    Object.values(groups)
      .flat()
      .map((item) => item.name)
      .sort(),
    [...names].sort(),
  )
  assert.deepEqual(
    Array.from(page.matchAll(/<h2>([^<]+)<\/h2>/g), (match) => match[1]),
    names,
  )
})

test('The offline comparison follows the selected day, birthday and filter, including after zoom', () => {
  const slider = { value: '201', max: '365', setAttribute() {}, oninput() {} }
  const preview = { value: '2027-07-20', onchange() {} }
  const next = { onclick() {} }
  const group = { value: '', onchange() {} }
  const notes = { checked: true, onchange() {} }
  const birth = { value: '', onchange() {} }
  const showBirthday = { onclick() {} }
  const back = { onclick() {} }
  const figures = catalog.map(() => {
    const img = { src: '' }
    const button = {
      style: {},
      onclick() {},
      setAttribute() {},
      querySelector: (name: string) => (name === 'img' ? img : {}),
    }
    return { hidden: false, button, img, querySelector: (name: string) => (name === 'button' ? button : {}) }
  })
  const mode = { value: 'classic', onchange() {} }
  const desk = { hidden: false, open: false }
  const color = { value: '', oninput() {} }
  const reset = { disabled: true, onclick() {} }
  const theme = { value: 'paper', onchange() {} }
  const fields: Record<string, unknown> = {
    '#preview-date': preview,
    '#next': next,
    '#day': slider,
    '#group': group,
    '#birth': birth,
    '#birthday': showBirthday,
    '#theme': theme,
    '#desk': desk,
    '#mode': mode,
    '#count': { checked: true },
    '#details': { checked: true },
    '#note': { value: 'rotate' },
    '#color': color,
    '#reset': reset,
    '#notes': notes,
    '#all': back,
    section: { querySelectorAll: () => figures, classList: { toggle() {} } },
  }
  const script = page.match(/<script>([\s\S]+)<\/script>/)?.[1]
  assert.ok(script)
  runInNewContext(script, {
    window: { scrollY: 0, scrollTo() {} },
    document: { querySelector: (name: string) => fields[name] ?? {}, addEventListener() {} },
  })
  const svg = (i: number) => decodeURIComponent(figures[i].img.src.split(',')[1])
  const visible = () => catalog.filter((_, i) => !figures[i].hidden)
  const date = parseDate('2027-07-20')!
  const paper = themes.paper
  const full = (art: Artwork) => compose(1206, 2622, art, paper.bg)
  catalog.forEach((item, i) => {
    assert.ok(svg(i) === full(render(item, date, paper)), item.name)
  })
  const matches = catalog.findIndex((item) => item.name === 'Matches')
  showBirthday.onclick()
  assert.equal(slider.value, '224')
  assert.match(svg(matches), /data-celebration="birthday"/)
  birth.value = '2000-02-29'
  birth.onchange()
  showBirthday.onclick()
  assert.equal(slider.value, '59')
  const birthday = parseDate('2027-02-28')!
  assert.ok(svg(3) === full(orbit(birthday, paper, parseDate(birth.value), true)))
  assert.match(svg(3), /data-celebration="birthday"/)
  assert.ok(svg(2) === full(render(catalog[2], birthday, paper, true, parseDate(birth.value))))
  group.value = 'Computers'
  group.onchange()
  assert.deepEqual(visible(), groups.Computers)
  assert.ok(desk.open)
  const deskIndex = catalog.indexOf(groups.Computers[0])
  color.value = '#142638'
  color.oninput()
  for (const value of ['classic', 'wear']) {
    mode.value = value
    mode.onchange()
    assert.equal(svg(deskIndex).includes('id="patina"'), value === 'wear')
    assert.ok(svg(deskIndex).includes('fill="#142638"'))
    assert.ok(svg(deskIndex).includes('Happy 27th Birthday!'))
    assert.ok(svg(deskIndex).includes('data-caption="daily"'))
    assert.ok(svg(deskIndex).includes('data-footer="progress"'))
  }
  figures[deskIndex].button.onclick()
  notes.checked = false
  notes.onchange()
  assert.ok(!svg(deskIndex).includes('data-caption'))
  assert.ok(svg(deskIndex).includes('Happy 27th Birthday!'))
  notes.checked = true
  theme.value = 'sage'
  theme.onchange()
  assert.ok(svg(deskIndex).includes('fill="' + themes.sage.bg + '"'))
  assert.ok(reset.disabled)
  back.onclick()
  theme.value = 'paper'
  theme.onchange()
  group.value = ''
  group.onchange()
  assert.deepEqual(visible(), catalog)
  group.value = 'Favorites'
  group.onchange()
  assert.deepEqual(visible(), groups.Favorites)
  assert.ok(desk.hidden)
  figures[9].button.onclick()
  assert.deepEqual(
    visible().map((item) => item.name),
    ['Gondola'],
  )
  notes.checked = false
  notes.onchange()
  back.onclick()
  assert.deepEqual(visible(), groups.Favorites)
  assert.doesNotMatch(svg(5), /data-caption/)
  assert.match(svg(matches), /data-celebration="birthday"/)
  group.value = ''
  group.onchange()
  assert.equal(visible().length, catalog.length)
  assert.ok(svg(3) === full(orbit(birthday, paper, parseDate(birth.value), false)))
  for (const year of [2026, 2028, 2100]) {
    preview.value = year + '-01-01'
    preview.onchange()
    assert.equal(slider.max, year === 2028 ? '366' : '365')
    showBirthday.onclick()
    assert.equal(preview.value, year + (year === 2028 ? '-02-29' : '-02-28'))
    assert.match(svg(matches), /data-celebration="birthday"/)
    slider.value = slider.max
    slider.oninput()
    assert.equal(preview.value, year + '-12-31')
    next.onclick()
    assert.equal(preview.value, year + 1 + '-01-01')
    assert.equal(slider.value, '1')
  }
})

test('Matches replaces just the active month on the birthday, including leap birthdays', () => {
  const matches = catalog.find((item) => item.name === 'Matches')!
  const birth = parseDate('2000-02-29')
  for (const year of [2027, 2028]) {
    const total = year === 2027 ? 365 : 366
    const lastDayOfFebruary = calendarDate(year, 3, 0)
    for (let i = 1; i <= total; i++) {
      const date = calendarDate(year, 1, i)
      const wallpaper = (dob: Date | null) =>
        compose(1206, 2622, render(matches, date, themes.paper, false, dob))
      const output = wallpaper(birth)
      if (date.getTime() !== lastDayOfFebruary.getTime()) {
        assert.ok(output === wallpaper(null), date.toISOString())
        continue
      }
      assert.equal(output.match(/data-celebration="birthday"/g)?.length, 1)
      assert.match(output, /data-celebration="birthday" transform="translate\(-292.5 486\)"/)
      assert.equal(output.match(/stroke-width="23"/g)?.length, 11)
      assert.equal(output.match(/height="73"/g)?.length, 10)
    }
  }
})

test('The shared countdown handles singular, leap and final days', () => {
  const gondola = catalog.find((item) => item.name === 'Gondola')!
  for (const [date, expected] of [
    ['2027-07-20', '164 days left in 2027'],
    ['2027-12-30', '1 day left in 2027'],
    ['2027-12-31', '2027 complete'],
    ['2028-01-01', '365 days left in 2028'],
  ]) {
    const svg = compose(1206, 2622, render(gondola, parseDate(date)!, themes.paper, false))
    assert.ok(svg.includes(`aria-label="${expected}"`), date)
  }
})

test('Quarters puts each date in a distinct Sunday-aligned cell of the right quadrant', () => {
  const quarters = catalog.find((item) => item.name === 'Quarters')!
  assert.ok(!catalog.some((item) => item.name === 'Bands'))
  for (const year of [2027, 2028]) {
    const cells = new Set<string>()
    const sizes = [0, 0, 0, 0]
    const total = year === 2027 ? 365 : 366
    for (let i = 1; i <= total; i++) {
      const date = calendarDate(year, 1, i)
      const svg = compose(1206, 2622, render(quarters, date, themes.paper, false))
      const ring = svg.match(/<circle cx="(-?\d+)" cy="(\d+)"/)
      assert.ok(ring)
      const x = Number(ring[1]),
        y = Number(ring[2])
      const quarter = Math.floor(date.getUTCMonth() / 3)
      const quadrant = (x > 0 ? 1 : 0) + (y > 410 ? 2 : 0)
      assert.equal(quadrant, quarter)
      assert.equal((x - (x < 0 ? -153 : 153)) / 30 + 3, date.getUTCDay())
      assert.equal((svg.match(/<circle /g) ?? []).length, 1)
      sizes[quadrant]++
      cells.add(x + ',' + y)
    }
    assert.deepEqual(sizes, [total - 275, 91, 92, 92])
    assert.equal(cells.size, total)
  }
})
