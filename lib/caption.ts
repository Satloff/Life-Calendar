import type { Note } from './events'
import { label, labelWidth } from './label'
import { stamp } from './icons'
import { orbitAccent, type Theme } from './themes'

const width = 766
const tracking = -0.55

// Prefer a pause in the sentence. Keep articles, names and measurements together.
function breakCost(before: string, after: string) {
  if (
    /\d$/.test(before) &&
    /^(cm|km|m|mm|ft|seconds?|minutes?|hours?|days?|years?|million|billion|percent|degrees)\b/i.test(after)
  )
    return 100000
  if (
    /^(a|an|the|of|to|in|and|for|with|its|at|as|on|from|by|their|his|her|over|about|than|into|up|every|our|your|two|three|New)$/i.test(
      before,
    )
  )
    return 16000
  if (/^[A-Z]/.test(before) && /^[A-Z]/.test(after) && !/[.!?]$/.test(before)) return 12000
  if (/[.,!?]$/.test(before)) return -3500
  return 0
}

// All lines use the same type size. Choose the most even set of breaks
// that fits the lock screen, up to three lines for the longest facts.
export function captionLayout(note: Note) {
  const words = note.text.split(' ')
  const size = note.title ? 39 : 41
  const space = labelWidth(' ', size, tracking) + 2 * tracking
  const ends = [0]
  for (const word of words) ends.push(ends[ends.length - 1] + labelWidth(word, size, tracking) + space)
  const measure = (a: number, b: number) => ends[b] - ends[a] - space
  const n = words.length
  const total = measure(0, n)
  if (total <= width) return { lines: [note.text], size }
  let best = Infinity
  let cuts: number[] = []
  for (const count of [2, 3]) {
    const target = (total - space * (count - 1)) / count
    if (target > width && count === 2) continue
    function choose(start: number, breaks: number[], cost: number) {
      const last = breaks.length === count - 1
      for (let end = last ? n : start + 1; end <= n; end++) {
        const length = measure(start, end)
        if (length > width && count === 2) break
        const penalty = (length - target) ** 2 + 80 * Math.max(0, length - width) ** 2
        const score = cost + penalty
        if (last && score < best) {
          best = score
          cuts = [...breaks, end]
        } else if (!last && end < n) {
          choose(end, [...breaks, end], score + breakCost(words[end - 1], words[end]))
        }
      }
    }
    choose(0, [], 0)
    if (cuts.length) break
  }
  const lines = cuts.map((end, i) => words.slice(cuts[i - 1] ?? 0, end).join(' '))
  const longest = Math.max(...lines.map((line) => labelWidth(line, size, tracking)))
  return { lines, size: Math.min(size, (size * width) / longest) }
}

export function caption(day: number, colors: Theme, note: Note, orbit = false) {
  const icon = note.icon ?? (['mountain', 'moon', 'leaf', 'sun', 'flower', 'star', 'tree'] as const)[day % 7]
  const { title } = note
  const { lines, size } = captionLayout(note)
  const ink = { done: colors.done, now: orbit ? orbitAccent(colors) : colors.now }
  const mark = lines.length === 3 ? (orbit ? 47 : 38) : title ? 49 : 65
  const gap = lines.length === 3 ? 12 : title ? 22 : 17
  const lead = size * 1.2
  const height = mark + gap + size + (lines.length - 1) * lead
  const top = Math.max(orbit ? 989 : 1001, 1091 - height / 2)
  const titleSize = 44
  const natural = title ? labelWidth(title, titleSize, -0.65) : 0
  const titleWidth = Math.min(natural, width - mark - 16)
  const titleY = top + mark / 2 + (natural ? 0.35 * titleSize * titleWidth / natural : 0)
  const left = -(mark + (title ? titleWidth + 16 : 0)) / 2
  const baseline = top + mark + gap + size * 0.77
  return (
    '<g data-caption="daily">' +
    stamp(icon, left, top, mark, ink) +
    (title ? label(title, (mark + 16) / 2, titleY, titleSize, colors.heading, 2.1, -0.65, titleWidth) : '') +
    lines
      .map((line, i) => label(line, 0, baseline + i * lead, size, ink.done, 0.5, tracking, width))
      .join('') +
    '</g>'
  )
}
