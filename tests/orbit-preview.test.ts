import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { dailyNote, noteTitle } from '../lib/events'
import { orbit } from '../lib/orbit'
import { themes } from '../lib/themes'
import { occasions } from '../scripts/studies/occasions'
import { parseDate, yearProgress } from '../lib/calendar'

// Exercise the shipped standalone script without starting a Next server.
test('Orbit slider, arrows and wallpaper toggle share one daily note', () => {
  const html = readFileSync('docs/orbit.html', 'utf8')
  const script = html.match(/<script>([\s\S]+)<\/script>/)?.[1]
  assert.ok(script)
  const occasion = { value: '', onchange() {} }
  const birth = { value: '', onchange() {} }
  const date = { value: html.match(/id="date" type="date" value="([^"]+)"/)![1], onchange() {} }
  const day = { value: '', max: '', setAttribute() {}, oninput() {} }
  const notes = { checked: true, onchange() {} }
  const heading = { textContent: '' }
  const note = { textContent: '' }
  const previous = { onclick() {} }
  const next = { onclick() {} }
  const img = { src: '' }
  const fields: Record<string, unknown> = {
    '#occasion': occasion,
    '#birth': birth,
    '#date': date,
    '#day': day,
    '#notes': notes,
    '#note-text': note,
    '#note-date': heading,
    '#previous': previous,
    '#next': next,
    '#save': {},
    '#palette': { value: 'paper' },
    '#size': { selectedIndex: 0, add() {} },
    '.screen': { style: {}, querySelector: () => ({}) },
    img,
    small: {},
  }
  runInNewContext(script, { document: { querySelector: (key: string) => fields[key] }, Option: class {} })
  const svg = () => decodeURIComponent(img.src.split(',')[1])
  assert.equal(heading.textContent, 'National Donut Day')
  assert.match(note.textContent, /wine bottle/)
  assert.match(svg(), /data-celebration="donut"/)
  assert.match(svg(), /42% complete, 210 days left/)
  date.value = '2027-07-20'
  date.onchange()
  const july = svg()
  assert.equal(heading.textContent, 'On this day in 1969')
  assert.equal(note.textContent, 'Apollo 11 lands on the Moon')
  next.onclick()
  assert.equal(date.value, '2027-07-21')
  previous.onclick()
  assert.ok(svg() === july)
  for (const [year, count] of [
    [2027, 365],
    [2028, 366],
  ]) {
    date.value = year + '-01-01'
    date.onchange()
    assert.equal(Number(day.max), count)
    for (const ordinal of [1, 8, 34, 60, 73, 201, 216, 304, count - 1, count]) {
      day.value = String(ordinal)
      day.oninput()
      const selected = parseDate(date.value)!
      assert.equal(note.textContent, dailyNote(selected, null).text)
      assert.equal(heading.textContent, noteTitle(dailyNote(selected, null)) ?? '')
      if (year === 2027 && ordinal === 34) assert.equal(heading.textContent, 'National Carrot Cake Day')
      if (year === 2027 && ordinal === 216)
        assert.equal(heading.textContent, 'National Chocolate Chip Cookie Day')
      if (year === 2027 && ordinal === 304) assert.equal(heading.textContent, '')
      assert.doesNotMatch(svg(), /undefined|NaN/)
      assert.match(svg(), /data-caption="daily"/)
      notes.checked = false
      notes.onchange()
      assert.doesNotMatch(svg(), /data-caption="daily"/)
      assert.equal(note.textContent, dailyNote(selected, null).text)
      notes.checked = true
      notes.onchange()
    }
  }
  for (const kind of Object.keys(occasions)) {
    assert.ok(html.includes('<option value="' + kind + '">'))
    date.value = '2027-01-01'
    date.onchange()
    occasion.value = kind
    occasion.onchange()
    assert.ok(svg().includes('data-celebration="' + kind + '"'), kind)
    const { left, percent } = yearProgress(parseDate(date.value)!)
    assert.ok(svg().includes(percent + '% complete, ' + left + ' days left'))
    assert.doesNotMatch(svg(), /NaN|undefined/)
    notes.checked = false
    notes.onchange()
    assert.doesNotMatch(svg(), /data-celebration|% complete/)
    notes.checked = true
    notes.onchange()
  }
  date.value = '2027-02-14'
  date.onchange()
  birth.value = '2020-02-29'
  birth.onchange()
  assert.equal(date.value, '2027-02-28')
  assert.equal(note.textContent, 'Happy 7th birthday!')
  birth.value = '1927-12-25'
  birth.onchange()
  assert.equal(note.textContent, 'Happy 100th birthday!')
  assert.ok(svg().includes('data-celebration="birthday"'))
  birth.value = ''
  birth.onchange()
  assert.ok(svg().includes('data-celebration="lights"'))
})

test('Orbit keeps progress on personal milestones, moving holidays and year boundaries', () => {
  const example = (iso: string, birth?: string) =>
    orbit(parseDate(iso)!, themes.paper, parseDate(birth ?? null), true)
  assert.match(example('2027-01-01'), /0% complete, 364 days left/)
  assert.match(example('2028-02-29'), /16% complete, 306 days left/)
  assert.match(example('2027-12-30', '1992-12-30'), /99% complete, 1 day left/)
  assert.match(example('2028-12-31'), /100% complete, 0 days left/)
  assert.match(example('2027-05-01', '1999-12-14'), /data-celebration="rocket"/)
  assert.match(example('2028-07-01'), /data-celebration="halfway"/)
  assert.match(example('2028-11-23'), /data-celebration="thanksgiving"/)
  assert.match(example('2027-08-12', '1992-08-12'), /61% complete, 141 days left/)
  assert.doesNotMatch(example('2027-07-20'), /data-celebration|% complete/)
})
