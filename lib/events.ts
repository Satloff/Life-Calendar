import type { Celebration } from './celebration'
import { thanksgiving, birthday, calendarDate, daysBetween, ordinal, yearProgress } from './calendar'
import { almanac } from './almanac'

export type Icon =
  | 'mirror'
  | 'clock'
  | 'cube'
  | 'wave'
  | 'planet'
  | 'star'
  | 'heart'
  | 'moon'
  | 'cake'
  | 'mountain'
  | 'ghost'
  | 'tree'
  | 'pi'
  | 'flower'
  | 'rocket'
  | 'note'
  | 'leaf'
  | 'flag'
  | 'sun'
  | 'candle'
  | 'egg'
  | 'duck'
  | 'alien'
  | 'snow'
export type Note = {
  text: string
  celebration?: Celebration
  title?: string
  icon?: Icon
  anniversaryYear?: number
}
export function noteTitle(note: Note) {
  return note.anniversaryYear ? 'On this day in ' + note.anniversaryYear : note.title
}
function celebration(
  kind: Exclude<Celebration['kind'], 'birthday'>,
  text: string,
  icon: Icon,
  title?: string,
): Note {
  return { text, icon, title, celebration: { kind } }
}
const event = (text: string, icon: Icon = 'star', title?: string): Note => ({ text, icon, title })

// Gregorian Easter, Meeus/Jones/Butcher algorithm.
export function easter(year: number) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const encoded = h + l - 7 * m + 114
  return calendarDate(year, Math.floor(encoded / 31), (encoded % 31) + 1)
}

// Hong Kong civil dates. Some ICU releases put 2027 a day late.
// Do not guess beyond the checked range. See SOURCES.md.
const lunarNewYear: Record<number, string> = {
  2020: '1-25',
  2021: '2-12',
  2022: '2-1',
  2023: '1-22',
  2024: '2-10',
  2025: '1-29',
  2026: '2-17',
  2027: '2-6',
  2028: '1-26',
  2029: '2-13',
  2030: '2-3',
  2031: '1-23',
  2032: '2-11',
  2033: '1-31',
  2034: '2-19',
  2035: '2-8',
  2036: '1-28',
  2037: '2-15',
  2038: '2-4',
  2039: '1-24',
  2040: '2-12',
  2041: '2-1',
  2042: '1-22',
  2043: '2-10',
  2044: '1-30',
  2045: '2-17',
  2046: '2-6',
  2047: '1-26',
  2048: '2-14',
  2049: '2-2',
  2050: '1-23',
  2051: '2-11',
  2052: '2-1',
  2053: '2-19',
  2054: '2-8',
  2055: '1-28',
  2056: '2-15',
  2057: '2-4',
  2058: '1-24',
  2059: '2-12',
  2060: '2-2',
  2061: '1-21',
  2062: '2-9',
  2063: '1-29',
  2064: '2-17',
  2065: '2-5',
  2066: '1-26',
  2067: '2-14',
  2068: '2-3',
  2069: '1-23',
  2070: '2-11',
  2071: '1-31',
  2072: '2-19',
  2073: '2-7',
  2074: '1-27',
  2075: '2-15',
  2076: '2-5',
  2077: '1-24',
  2078: '2-12',
  2079: '2-2',
  2080: '1-22',
  2081: '2-9',
  2082: '1-29',
  2083: '2-17',
  2084: '2-6',
  2085: '1-26',
  2086: '2-14',
  2087: '2-3',
  2088: '1-24',
  2089: '2-10',
  2090: '1-30',
  2091: '2-18',
  2092: '2-7',
  2093: '1-27',
  2094: '2-15',
  2095: '2-5',
  2096: '1-25',
  2097: '2-12',
  2098: '2-1',
  2099: '1-21',
  2100: '2-9',
}
const hebrew = new Intl.DateTimeFormat('en-US-u-ca-hebrew', {
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})
const holyDays: Record<string, Note> = {
  '15 Nisan': event('Passover', 'candle'),
  '1 Tishri': event('Rosh Hashanah', 'leaf'),
  '10 Tishri': event('Yom Kippur', 'candle'),
  '25 Kislev': celebration('hanukkah', 'Hanukkah', 'candle'),
}

const fixed: Record<string, Note> = {
  '2-2': event('Groundhog Day. Groundhog Day.'),
  '2-14': celebration('valentine', "Happy Valentine's Day", 'heart'),
  '2-29': celebration('frog', 'Happy Leap Day!', 'egg'),
  '3-8': event("International Women's Day", 'flower'),
  '3-14': celebration('pi', '3.141592653589793', 'pi', 'Pi Day'),
  '3-17': event("Happy St. Patrick's Day", 'leaf'),
  '4-1': celebration('disguise', 'April Fools!', 'duck'),
  '4-22': event('Earth Day', 'leaf'),
  '5-4': event('May the fourth be with you', 'rocket'),
  '6-19': event('Juneteenth', 'star'),
  '6-21': event('Make Music Day', 'note'),
  '7-4': event('Independence Day', 'flag'),
  '7-22': event('22/7', 'pi', 'Pi Approximation Day'),
  '8-13': event('Left-Handers Day', 'heart'),
  '9-11': event('We remember', 'candle', 'September 11'),
  '9-19': event('Talk Like a Pirate Day. Arrr!', 'flag'),
  '10-31': celebration('pumpkin', 'Happy Halloween', 'ghost'),
  '11-11': event('Veterans Day', 'flag'),
  '11-23': event('1  1  2  3  5  8  13', 'star', 'Fibonacci Day'),
  '12-11': celebration('mountain', 'International Mountain Day', 'mountain'),
  '12-24': event('Christmas Eve', 'snow'),
  '12-25': celebration('christmas', 'Merry Christmas', 'tree'),
}

export function holiday(date: Date, key: string) {
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + 1
  const d = date.getUTCDate()
  const weekday = date.getUTCDay()
  const nth = (day: number, n: number) => weekday === day && Math.ceil(d / 7) === n
  if (key === '1-1') return celebration('sunrise', 'Happy ' + y + '!', 'sun')
  if (key === '12-31') return celebration('fireworks', 'Next up, ' + (y + 1), 'star', "New Year's Eve")
  if (key === '9-11' && y >= 2001) return fixed[key]
  if (m === 1 && nth(1, 3)) return event('Martin Luther King Jr. Day', 'candle')
  if (key === lunarNewYear[y]) return celebration('lantern', 'Lunar New Year', 'moon')
  if (m === 2 && nth(1, 3)) return event("Presidents' Day", 'flag')
  if (+date === +easter(y)) return celebration('egg', 'Happy Easter', 'egg')
  if (m === 5 && weekday === 1 && d >= 25) return event('Memorial Day', 'candle')
  if (m === 9 && nth(1, 1)) return event('Labor Day', 'sun')
  if (+date === +thanksgiving(y)) return celebration('thanksgiving', 'Happy Thanksgiving', 'leaf')
  if (key === '12-25' && hebrew.format(date) === '25 Kislev')
    return celebration('lights', 'Christmas and Hanukkah', 'candle')
  if (key === '12-25' || key === '6-19' || key === '7-4' || key === '11-11') return fixed[key]
  const holyDay = holyDays[hebrew.format(date)]
  if (holyDay) return holyDay
  if (m === 5 && nth(0, 2)) return event("Mother's Day", 'flower')
  if (m === 6 && nth(0, 3)) return event("Father's Day", 'heart')
  if (m === 6 && nth(5, 1)) return celebration('donut', 'National Donut Day', 'sun')
  if (m === 7 && nth(0, 3)) return celebration('iceCream', 'National Ice Cream Day', 'snow')
  return key === '9-11' ? undefined : fixed[key]
}

export function dailyNote(date: Date, birth: Date | null): Note {
  const { year, day, total, left } = yearProgress(date)
  const key = date.getUTCMonth() + 1 + '-' + date.getUTCDate()
  if (birth && birthday(birth, year)?.getTime() === date.getTime()) {
    const age = year - birth.getUTCFullYear()
    return {
      text: age ? 'Happy ' + ordinal(age) + ' birthday!' : 'Welcome to the world!',
      icon: 'cake',
      celebration: { kind: 'birthday', age, days: daysBetween(birth, date) },
    }
  }
  const occasion = holiday(date, key)
  if (occasion) return occasion
  if (birth && date > birth) {
    const age = daysBetween(birth, date)
    if (age % 1000 === 0)
      return celebration('rocket', age.toLocaleString('en-US') + ' days on Earth', 'rocket')
    if (age % 3500 === 0) return event((age / 7).toLocaleString('en-US') + ' weeks on Earth', 'moon')
  }
  if (date.getUTCDate() === 13 && date.getUTCDay() === 5)
    return event(
      'Friday the 13th in ' + date.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' }),
      'ghost',
    )
  if (day === Math.ceil(total / 2)) return celebration('halfway', 'Halfway through ' + year, 'sun')
  if (day === 100) return event('Triple digits! Day 100 of ' + year)
  if (day === 256) return event('2 to the eighth power is 256.', 'alien', "Programmers' Day")
  if (left === 100) return event('The final 100 days start tomorrow', 'flag')
  return almanac(date, day)
}
