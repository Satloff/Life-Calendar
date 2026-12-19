import { months } from './constants'
import type { Note } from './events'
import { lettering } from './font'
import { stamp } from './icons'
import type { Theme } from './themes'

function splitNote(text: string) {
  if (text.length <= 29) return [text]
  const spaces = Array.from(text.matchAll(/ +/g), (match) => match.index)
  const middle = text.length / 2
  const cut = spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0]
  return cut ? [text.slice(0, cut), text.slice(cut).trim()] : [text]
}

export function caption(selected: Date, day: number, colors: Theme, note: Note) {
  const icon = note.icon ?? (['mountain', 'moon', 'leaf', 'sun', 'flower', 'star', 'tree'] as const)[day % 7]
  const date = months[selected.getUTCMonth()] + ' ' + String(selected.getUTCDate()).padStart(2, '0')
  const heading = note.anniversaryYear
    ? date + ', ' + note.anniversaryYear
    : date + '  /  DAY ' + String(day).padStart(3, '0')
  const lines = splitNote(note.text)
  const y = lines.length === 1 ? 1104 : 1085
  return [
    `<path stroke="${colors.done}" opacity=".45" stroke-width="2" d="M-373 1030h746"/>`,
    stamp(icon, -375, 1063, 116, colors),
    lettering(heading, -217, y, 31, colors.now, 'left'),
    ...lines.map((line, i) => lettering(line, -217, y + 52 + i * 43, 36, colors.done, 'left', 590)),
  ].join('')
}
