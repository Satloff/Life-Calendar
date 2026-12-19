import { yearProgress } from './calendar'
import { caption } from './caption'
import { dailyNote } from './events'
import { label } from './label'
import type { Theme } from './themes'

export function yearSummary(year: number, left: number) {
  if (left === 0) return year + ' complete'
  return left + (left === 1 ? ' day left in ' : ' days left in ') + year
}

// The inside edges of the buttons are 218 points apart. Limit the line to
// 166 points so it retains at least 17 points per side at 10% centered zoom.
export function progressLine(text: string, color: Theme) {
  return `<g data-footer="progress" aria-label="${text}" opacity=".74">${label(text, 0, 4.3, 13, color.done, 0.18, -0.18, 166)}</g>`
}

export function yearView(
  art: string,
  date: Date,
  color: Theme,
  birth: Date | null,
  notes: boolean,
  summary?: string,
) {
  const { year, day, left } = yearProgress(date)
  const note = notes ? caption(day, color, dailyNote(date, birth), true) : ''
  return {
    body:
      `<g transform="translate(0 ${notes ? 50 : 185})">${art}</g>` +
      (note ? `<g transform="translate(0 -42)">${note}</g>` : ''),
    footer: progressLine(summary ?? yearSummary(year, left), color),
  }
}
