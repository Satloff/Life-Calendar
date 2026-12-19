import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { dailyNote, noteTitle } from '../lib/events'
import { parseDate } from '../lib/calendar'

// Exercise the shipped standalone script without starting a Next server.
test('Orbit slider, arrows and wallpaper toggle share one daily note', () => {
  const html = readFileSync('docs/orbit.html', 'utf8')
  const script = html.match(/<script>([\s\S]+)<\/script>/)?.[1]
  assert.ok(script)
  const date = { value: '2027-07-20', onchange() {} }
  const day = { value: '', max: '', setAttribute() {}, oninput() {} }
  const notes = { checked: true, onchange() {} }
  const heading = { textContent: '' }
  const note = { textContent: '' }
  const previous = { onclick() {} }
  const next = { onclick() {} }
  const img = { src: '' }
  const fields: Record<string, unknown> = {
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
    for (const ordinal of [1, 8, 34, 60, 73, 201, 304, count - 1, count]) {
      day.value = String(ordinal)
      day.oninput()
      const selected = parseDate(date.value)!
      assert.equal(note.textContent, dailyNote(selected, null).text)
      assert.equal(heading.textContent, noteTitle(dailyNote(selected, null)) ?? '')
      if (year === 2027 && ordinal === 34) assert.equal(heading.textContent, '1/96 of a day')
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
})
