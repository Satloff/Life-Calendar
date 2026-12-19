import { noteTitle, type Note } from './events'
import { label } from './label'
import { stamp } from './icons'
import { orbitAccent, type Theme } from './themes'

// Balance lines and avoid dangling short words on the first line.
function splitNote(text: string) {
  if (text.length <= 33) return [text]
  const spaces = Array.from(text.matchAll(/ +/g), (match) => match.index)
  const score = (i: number) => {
    const dangling = /\b(a|an|the|of|to|in|and|for|with)$/i.test(text.slice(0, i))
    const measurement =
      /\d$/.test(text.slice(0, i)) &&
      /^ (cm|km|m|mm|seconds?|minutes?|hours?|days?|years?)\b/i.test(text.slice(i))
    return Math.abs(i - text.length / 2) + (dangling ? 6 : 0) + (measurement ? 12 : 0)
  }
  const cut = spaces.sort((a, b) => score(a) - score(b))[0]
  return cut ? [text.slice(0, cut), text.slice(cut).trim()] : [text]
}

export function caption(day: number, colors: Theme, note: Note, orbit = false) {
  const icon = note.icon ?? (['mountain', 'moon', 'leaf', 'sun', 'flower', 'star', 'tree'] as const)[day % 7]
  const title = noteTitle(note)
  const lines = splitNote(note.text)
  const accent = orbit ? orbitAccent(colors) : colors.now
  const top = orbit ? 988 : 1000
  const single = lines.length === 1
  const size = (orbit ? 82 : 70) - (title && !single ? 22 : 0)
  const titleY = single ? 1120 : 1086
  const baseline = single ? (title ? 1171 : 1153) : title ? 1138 : 1124
  return (
    `<g data-caption="daily">` +
    stamp(icon, -size / 2, top, size, { done: colors.done, now: accent }) +
    (title ? label(title, 0, titleY, 34, accent, 1, -0.4, 734) : '') +
    lines.map((line, i) => label(line, 0, baseline + i * 46, 42, colors.done, 0.95, -0.8, 760)).join('') +
    '</g>'
  )
}
