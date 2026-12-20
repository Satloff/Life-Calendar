import { birthday, yearProgress } from './calendar'
import { caption } from './caption'
import { dial } from './dial'
import { dailyNote } from './events'
import { label } from './label'
import type { Theme } from './themes'

export function orbit(date: Date, colors: Theme, birth: Date | null, notes: boolean) {
  const { day, year, percent, left } = yearProgress(date)
  const anniversary = birthday(birth, year)
  const special = anniversary ? yearProgress(anniversary).day - 1 : -1
  if (!notes) return dial(date, colors, special)
  const note = dailyNote(date, birth)
  const event = note.celebration
  const face = dial(date, colors, special, true, event)
  if (!event) return face + caption(day, colors, note, true)
  const extra =
    event.kind === 'birthday' && event.days
      ? event.days.toLocaleString('en-US') + ' days on Earth'
      : note.title
        ? note.text
        : ''
  const heading = note.title ?? note.text
  const remaining = left + (left === 1 ? ' day left' : ' days left')
  const progress = percent + '%  ·  ' + remaining
  return (
    face +
    `<g data-caption="daily">` +
    label(heading, 0, extra ? 1047 : 1083, 52, colors.heading, 1.8, -1.3, 760) +
    (extra ? label(extra, 0, 1104, 37, colors.done, 0.5, -0.55, 735) : '') +
    `<g opacity=".8" aria-label="${percent}% complete, ${remaining}">` +
    label(progress, 0, extra ? 1174 : 1153, 33, colors.done, 0.6, 0.3, 600) +
    '</g></g>'
  )
}
