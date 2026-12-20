import test from 'node:test'
import assert from 'node:assert/strict'
import {
  parseDate,
  thanksgiving,
  calendarDate,
  yearProgress,
  lifeProgress,
  birthday,
  todayIn,
  ordinal,
} from '../lib/calendar'
import { getParams } from '../lib/params'
import { dailyNote } from '../lib/events'
import { caption, captionLayout } from '../lib/caption'
import { labelWidth } from '../lib/label'
import { readFileSync } from 'node:fs'
import { history } from '../lib/discoveries'
import { almanac } from '../lib/almanac'
import { themes } from '../lib/themes'
import { paint } from '../lib/computer/palette'
import { orbit } from '../lib/orbit'

const date = (s: string) => parseDate(s)!
const note = (s: string, birth?: string) => {
  const entry = dailyNote(date(s), birth ? date(birth) : null)
  return [entry.title, entry.text].filter(Boolean).join(' ')
}
const now = new Date('2027-01-01T04:30:00Z')
const params = (query: string) => getParams('https://example.org/api/days?' + query, now)

test('old parameters, cache busters, themes and custom dimensions survive', () => {
  for (const theme of Object.keys(themes)) {
    const p = params(
      'width=1206&height=2622&_t=1&theme=' +
        theme +
        '&bg=https%3A%2F%2Fa.org%2Fi%3Fa%3D1%26b%3D2&birthdate=1990-5-15',
    )
    assert.deepEqual(
      [p.width, p.height, p.theme, p.bg, p.birthdate?.getUTCDate()],
      [1206, 2622, theme, 'https://a.org/i?a=1&b=2', 15],
    )
  }
  assert.ok(Object.hasOwn(themes, params('theme=random').theme))
  const p = params('theme=constructor&width=-1&height=foo&date=2026-02-29&birthdate=1999-04-31')
  assert.deepEqual([p.width, p.height, p.theme, p.birthdate], [1179, 2556, 'amber', null])
  assert.equal(p.date.toISOString().slice(0, 10), '2027-01-01')
  assert.equal(params('width=99999&height=99999').width, 1179)
})

test('dates are civil dates, even during a DST change or across New Year', () => {
  assert.equal(todayIn(now, 'America/Denver').getUTCFullYear(), 2026)
  assert.equal(todayIn(now, 'Pacific/Kiritimati').getUTCFullYear(), 2027)
  assert.equal(params('tz=nope').date.getUTCFullYear(), 2027)
  assert.equal(params('tz=America/Denver&date=2027-01-01').date.getUTCFullYear(), 2027)
  assert.equal(lifeProgress(date('2027-03-15'), date('2027-03-08')).weeks, 1)
  assert.equal(parseDate('2100-02-29'), null)
  assert.equal(parseDate('2000-02-29')?.getUTCDate(), 29)
  assert.deepEqual([1, 2, 3, 11, 12, 13, 21, 111].map(ordinal), [
    '1st',
    '2nd',
    '3rd',
    '11th',
    '12th',
    '13th',
    '21st',
    '111th',
  ])
})

test('every date of a 400 year Gregorian cycle has the right index and progress', () => {
  let count = 0
  for (let y = 2000; y < 2400; y++) {
    let index = 0
    for (let d = calendarDate(y, 1, 1); d.getUTCFullYear() === y; d.setUTCDate(d.getUTCDate() + 1)) {
      const p = yearProgress(d)
      assert.equal(p.day, ++index)
      assert.equal(p.left, p.total - index)
      assert.equal(p.percent === 100, d.getUTCMonth() === 11 && d.getUTCDate() === 31)
      count++
    }
    assert.equal(index, yearProgress(calendarDate(y, 12, 31)).total)
  }
  assert.equal(count, 146097)
})

test('leap birthdays agree across views and life ends on the actual 90th birthday', () => {
  const b = date('2000-02-29')
  assert.equal(birthday(b, 2027)?.getUTCDate(), 28)
  assert.equal(birthday(b, 2028)?.getUTCDate(), 29)
  assert.equal(birthday(b, 1999), null)
  assert.equal(lifeProgress(date('1999-01-01'), b).weeks, 0)
  assert.equal(lifeProgress(date('2089-12-31'), b).percent < 100, true)
  assert.equal(lifeProgress(date('2090-02-27'), b).percent, 99.9)
  assert.equal(lifeProgress(date('2090-02-28'), b).percent, 100)
  assert.equal(lifeProgress(date('2100-03-01'), b).percent, 100)
  assert.match(note('2027-02-28', '2000-02-29'), /27th birthday/i)
  assert.match(note('2027-01-01', '1990-01-01'), /birthday/i)
})

test('holidays follow the relevant calendar, including years with five Thursdays', () => {
  for (const y of [2024, 2025, 2026, 2027, 2028, 2029, 2030]) {
    const d = thanksgiving(y)
    assert.equal(d.getUTCDay(), 4)
    assert.ok(d.getUTCDate() >= 22 && d.getUTCDate() <= 28)
  }
  for (const [s, expected] of Object.entries({
    '2027-01-01': '2027',
    '2027-11-25': 'Thanksgiving',
    '2026-11-26': 'Thanksgiving',
    '2028-02-29': 'Leap',
    '2027-03-28': 'Easter',
    '2027-04-22': 'Passover',
    '2027-06-04': 'Donut',
    '2027-07-18': 'Ice Cream',
    '2027-09-11': 'remember',
    '2027-12-25': 'Christmas',
    '2027-12-31': '2028',
    '2026-02-17': 'Lunar New Year',
    '2027-02-06': 'Lunar New Year',
    '2028-01-26': 'Lunar New Year',
    '2028-11-23': 'Thanksgiving',
    '2050-01-23': 'Lunar New Year',
    '2071-01-31': 'Lunar New Year',
    '2100-02-09': 'Lunar New Year',
  }))
    assert.match(note(s), new RegExp(expected, 'i'), s)
  assert.doesNotMatch(note('2027-11-27'), /Thanksgiving/)
})

test('The almanac follows the calendar and gives every date a reading reference', () => {
  const reading = readFileSync('docs/discoveries.md', 'utf8')
  const sources = new Set(
    reading.split('\n').filter((line) => line.includes('](http')).map((line) => line.split(' | ')[0].slice(2)),
  )
  for (const [key, [year]] of Object.entries(history)) {
    const when = date(year + '-' + key)
    assert.equal(when.getUTCDate(), Number(key.split('-')[1]))
    const prior = calendarDate(year - 1, when.getUTCMonth() + 1, when.getUTCDate())
    assert.doesNotMatch(almanac(prior, yearProgress(prior).day).title ?? '', new RegExp(String(year)))
  }
  for (const y of [2026, 2027, 2028, 2100]) {
    for (let d = calendarDate(y, 1, 1); d.getUTCFullYear() === y; d.setUTCDate(d.getUTCDate() + 1)) {
      const note = almanac(d, yearProgress(d).day)
      assert.ok(sources.has(note.title ?? note.text), note.title ?? note.text)
      if (note.title && /, [0-9]{4}$/.test(note.title)) {
        const stamp = new Date(note.title + ' UTC')
        assert.equal(stamp.getUTCMonth(), d.getUTCMonth())
        assert.equal(stamp.getUTCDate(), d.getUTCDate())
      }
    }
    assert.equal(dailyNote(date(y + '-07-20'), null).title, 'July 20, 1969')
    assert.match(note(y + '-12-20'), /200-watt/)
  }
})

test('Named days, historical dates and Orbit celebrations use each theme’s heading color', () => {
  const historical = date('2027-07-20')
  const occasion = date('2027-08-04')
  const holiday = date('2027-12-25')
  const daily = date('2027-01-27')
  for (const theme of Object.values(themes)) {
    assert.notEqual(theme.heading, theme.done)
    const heading = 'fill="' + theme.heading + '"'
    for (const day of [historical, occasion]) {
      const svg = caption(yearProgress(day).day, theme, dailyNote(day, null))
      assert.ok(svg.includes(heading))
      assert.ok(svg.includes('fill="' + theme.done + '"'))
    }
    assert.ok(orbit(holiday, theme, null, true).includes(heading))
    assert.ok(!caption(27, theme, dailyNote(daily, null)).includes(heading))
  }
  assert.equal(params('theme=mac-blue').theme, 'mac-blue')
  assert.equal(paint('#809EB2'), themes['mac-blue'])
  assert.notEqual(paint('#000000').heading, paint('#ffffff').heading)
})

test('Every distinct fact fits the caption area at one readable type size', () => {
  const seen = new Set<string>()
  for (let y = 2026; y <= 2036; y++) {
    for (let d = calendarDate(y, 1, 1); d.getUTCFullYear() === y; d.setUTCDate(d.getUTCDate() + 1)) {
      const entry = dailyNote(d, null)
      if (seen.has(entry.text)) continue
      seen.add(entry.text)
      const { lines, size } = captionLayout(entry)
      assert.equal(lines.join(' '), entry.text)
      assert.ok(lines.length <= 3, entry.text)
      assert.equal(size, entry.title ? 36 : 38, entry.text)
      for (const line of lines) assert.ok(labelWidth(line, size, -0.55) <= 766.1, line)
    }
  }
})

test('every day has a short, renderable note', () => {
  for (let y = 2026; y <= 2100; y++) {
    for (let d = calendarDate(y, 1, 1); d.getUTCFullYear() === y; d.setUTCDate(d.getUTCDate() + 1)) {
      const entry = dailyNote(d, null)
      const heading = entry.title
      if (heading) assert.match(heading, /^[ -~]{1,40}$/)
      assert.match(entry.text, /^[ -~]{1,90}$/)
    }
  }
})

test('new year, personal milestones, holidays and moments of remembrance', () => {
  for (const [iso, expected] of Object.entries({
    '2027-01-18': 'Martin Luther King',
    '2027-02-15': 'Presidents',
    '2027-05-09': 'Mother',
    '2027-05-31': 'Memorial Day',
    '2027-06-19': 'Juneteenth',
    '2027-06-20': 'Father',
    '2027-07-04': 'Independence Day',
    '2027-09-06': 'Labor Day',
    '2027-10-02': 'Rosh Hashanah',
    '2027-10-11': 'Yom Kippur',
    '2027-12-25': 'Hanukkah',
    '2028-11-23': 'Thanksgiving',
    '2030-02-03': 'Lunar New Year',
    '2024-03-31': 'Easter',
    '2025-04-20': 'Easter',
    '2026-04-05': 'Easter',
  }))
    assert.ok(note(iso).includes(expected), iso + ' ' + note(iso))
  assert.match(note('2027-01-03', '2024-04-08'), /1,000 days/)
  assert.doesNotMatch(note('2027-09-11'), /happy/i)
  assert.match(note('2027-11-25', '1991-11-25'), /36th birthday/)
})

test('Fun days pair a real detail with the right date and yield to personal greetings', () => {
  for (const year of [2026, 2027, 2028, 2100]) {
    const cookie = year + '-08-04'
    assert.equal(dailyNote(date(cookie), null).title, 'National Chocolate Chip Cookie Day')
    assert.match(note(cookie), /Third graders/)
    assert.match(note(cookie, '1990-08-04'), /birthday/)
    assert.match(note(year + '-05-15'), /National Chocolate Chip Day/)
    assert.match(note(year + '-12-04'), /National Cookie Day/)
    assert.match(note(year + '-09-29'), /coffee/)
    assert.match(note(year + '-10-17'), /National Pasta Day.*spaghetti.*twist/)
  }
  assert.match(note('2027-02-06'), /Lunar New Year/)
  assert.match(note('2026-02-07'), /Ice Cream for Breakfast Day/)
  assert.match(note('2027-03-29'), /Piano Day/)
  assert.match(note('2028-03-28'), /Piano Day/)
  assert.match(note('2027-09-04'), /National Hummingbird Day/)
  assert.match(note('2027-09-18'), /International Red Panda Day/)
  assert.match(note('2031-01-27'), /Holocaust Remembrance Day/)
})

test('The complete almanac, including facts behind Desk greetings, has no repeats or filler', () => {
  for (let year = 2026; year <= 2100; year++) {
    const used = new Set<string>()
    const total = yearProgress(calendarDate(year, 1, 1)).total
    for (let day = 1; day <= total; day++) {
      const entry = almanac(calendarDate(year, 1, day), day)
      assert.ok(!used.has(entry.text), year + ' repeated ' + entry.text)
      used.add(entry.text)
      assert.match(entry.text, /^[ -~]{1,90}$/)
      if (entry.text !== 'Holocaust Remembrance Day') {
        assert.doesNotMatch(
          entry.text,
          /^(?:Write |Draw |Call |Tell |Ask |Take a |Pick |Recreate |Swap |Thank )/,
        )
      }
    }
  }
})
