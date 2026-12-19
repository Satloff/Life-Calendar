import { birthday, yearProgress } from './calendar'
import { grid } from './grid'
import { label } from './label'
import { field } from './marks'
import { orbitAccent, type Theme } from './themes'
import { yearView } from './year-view'

export function quarters(date: Date, color: Theme, birth: Date | null, notes: boolean) {
  const { year, day } = yearProgress(date)
  const anniversary = birthday(birth, year)
  const special = anniversary ? yearProgress(anniversary).day - 1 : -1
  const accent = orbitAccent(color)
  const dots = field(day - 1, special, { ...color, now: accent })
  const headers = grid('quarters', year).panels.map(({ first, count, offset, label: name }, q) => {
    // Reserve all 14 week rows, even when a quarter fits in 13.
    const center = q % 2 === 0 ? -153 : 153
    const top = q < 2 ? 106 : 488
    for (let i = 0; i < count; i++) {
      const slot = offset + i
      const x = center + ((slot % 7) - 3) * 30
      const y = top + Math.floor(slot / 7) * 22
      dots.mark(first + i, x, y, 16, true)
    }
    const active = day > first && day <= first + count
    return label(name, center, top - 31, 38, active ? accent : color.done, active ? 1.6 : 0.9, -0.5)
  })
  return yearView(headers.join('') + dots.render(), date, color, birth, notes)
}
