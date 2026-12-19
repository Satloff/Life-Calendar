import { birthday, calendarDate, daysBetween, parseDate, yearProgress } from '../../lib/calendar'
import type { Celebration } from '../../lib/celebration'
import { dailyNote } from '../../lib/events'

// The fallback is an example for years without this illustration, such as a common year for Leap Day.
export const occasions = {
  birthday: ['Birthday', null],
  rocket: ['Days on Earth (1,000s)', null],
  sunrise: ["New Year's Day", '2027-01-01'],
  lantern: ['Lunar New Year', '2027-02-06'],
  valentine: ["Valentine's Day", '2027-02-14'],
  frog: ['Leap Day', '2028-02-29'],
  pi: ['Pi Day', '2027-03-14'],
  egg: ['Easter', '2027-03-28'],
  disguise: ["April Fools' Day", '2027-04-01'],
  donut: ['National Donut Day', '2027-06-04'],
  halfway: ['Halfway through the year', '2027-07-02'],
  iceCream: ['National Ice Cream Day', '2027-07-18'],
  pumpkin: ['Halloween', '2027-10-31'],
  thanksgiving: ['Thanksgiving', '2027-11-25'],
  mountain: ['International Mountain Day', '2027-12-11'],
  hanukkah: ['Hanukkah', '2026-12-05'],
  christmas: ['Christmas', '2026-12-25'],
  lights: ['Christmas and Hanukkah', '2027-12-25'],
  fireworks: ["New Year's Eve", '2027-12-31'],
} satisfies Record<Celebration['kind'], [string, string | null]>

export function jumpDate(kind: Celebration['kind'], selected: Date, birth: Date | null) {
  const year = selected.getUTCFullYear()
  if (kind === 'birthday') return birth && birthday(birth, Math.max(year, birth.getUTCFullYear()))
  if (kind === 'rocket') {
    if (!birth) return null
    const first = Math.max(1, Math.ceil(daysBetween(birth, selected) / 1000))
    // Skip milestones that coincide with higher priority events.
    for (let i = first; i < first + 10; i++) {
      const d = calendarDate(birth.getUTCFullYear(), birth.getUTCMonth() + 1, birth.getUTCDate() + i * 1000)
      if (d.getUTCFullYear() > 9999) break
      if (dailyNote(d, birth).celebration?.kind === kind) return d
    }
    return null
  }
  // Use the same calendar as the renderer, including moving holidays and conflicts.
  const { total } = yearProgress(selected)
  for (let day = 1; day <= total; day++) {
    const d = calendarDate(year, 1, day)
    if (dailyNote(d, birth).celebration?.kind === kind) return d
  }
  return parseDate(occasions[kind][1])
}
